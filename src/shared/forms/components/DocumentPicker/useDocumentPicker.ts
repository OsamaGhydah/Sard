import { useEffect, useRef, useState } from 'react';
import RNFS from 'react-native-fs';
import { pick } from '@react-native-documents/picker';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { DocumentPickerPropsType } from '@/shared/forms/components/DocumentPicker/DocumentPicker.types';
import FileViewer from 'react-native-file-viewer';
import { downloadFile, openSnackBar } from '@/shared/utils/helpers';
import { PermissionsAndroid, Platform } from 'react-native';
import { useDispatch } from 'react-redux';
import { devLog } from '@/shared/utils/logger';

function extensionFromMime(mime?: string): string {
  if (!mime || mime === 'file') return 'jpg';
  const m = mime.toLowerCase();
  if (m.includes('png')) return 'png';
  if (m.includes('webp')) return 'webp';
  if (m.includes('heic')) return 'heic';
  if (m.includes('pdf')) return 'pdf';
  if (m.includes('jpeg') || m.includes('jpg')) return 'jpg';
  return 'jpg';
}

/** Camera often omits fileName; API expects strFileName / documenT_PATH like the web client. */
function resolveAttachmentDisplayName(file: any): string {
  const fromMeta = file?.fileName || file?.name;
  if (fromMeta && String(fromMeta).trim()) {
    return String(fromMeta).trim();
  }
  const uri = file?.uri || '';
  const segment = uri.split('/').pop()?.split('?')[0];
  if (segment && /\.[a-z0-9]+$/i.test(segment)) {
    return segment;
  }
  const ext = extensionFromMime(file?.type);
  return `attachment_${Date.now()}_${Math.random().toString(36).slice(2, 10)}.${ext}`;
}

function normalizeBase64Payload(raw: string): string {
  let s = raw.replace(/\s/g, '');
  const marker = 'base64,';
  const i = s.indexOf(marker);
  if (i !== -1) {
    s = s.slice(i + marker.length);
  }
  return s;
}

export const useCustomDocumentPicker = (props: DocumentPickerPropsType) => {
  const [showActionsBtns, setShowActionsBtns] = useState(false);
  const [fileResponses, setFileResponses] = useState<any[]>([]);
  const shouldSyncToFormikRef = useRef(false);
  const syncingFromPropsRef = useRef(false);
  /** Last array reference we passed to Formik — avoids props echo + detects stale shorter values. */
  const lastPushedToFormikRef = useRef<any[] | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const dispatch = useDispatch();

  const checkDocumentOptions = () => {
    setShowActionsBtns(true);
  };

  useEffect(() => {
    if (props.value == null || props.value === '') return;

    // Formik often passes back the exact array we set — ignore to avoid extra cycles.
    if (props.value === lastPushedToFormikRef.current) {
      return;
    }

    const incoming = Array.isArray(props.value) ? props.value : [props.value];

    setFileResponses(prev => {
      // Stale shorter or empty Formik/Redux value must not wipe files we already merged locally.
      const staleShrink =
        Array.isArray(prev) &&
        incoming.length < prev.length &&
        incoming.length > 0;
      const staleClear =
        Array.isArray(prev) && prev.length > 0 && incoming.length === 0;

      if (staleShrink || staleClear) {
        const next = [...prev];
        lastPushedToFormikRef.current = next;
        const p = propsRef.current;
        p.setFieldValue(p.item.controlName, next);
        p.onChangeFunction?.(next);
        return prev;
      }

      syncingFromPropsRef.current = true;
      lastPushedToFormikRef.current = incoming;
      return incoming;
    });
  }, [props.value]);

  useEffect(() => {
    if (syncingFromPropsRef.current) {
      syncingFromPropsRef.current = false;
      // Parent state (e.g. Add Claims fileResponse) is only updated via onChange.
      // When we hydrate from Formik props, we must notify or submit still sees stale files.
      propsRef.current.onChangeFunction?.(fileResponses);
      return;
    }

    if (!shouldSyncToFormikRef.current) return;
    shouldSyncToFormikRef.current = false;

    const p = propsRef.current;
    const next = [...fileResponses];
    lastPushedToFormikRef.current = next;
    p.setFieldValue(p.item.controlName, next);
    p.onChangeFunction?.(next);
  }, [fileResponses]);

  const buildFileResponseObject = async (file: any) => {
    if (!file?.uri) return null;

    try {
      const base64Raw = await RNFS.readFile(file.uri, 'base64');
      const base64 = normalizeBase64Payload(base64Raw);
      const name = resolveAttachmentDisplayName(file);

      return {
        name,
        fileName: name,
        type: file.type || 'image/jpeg',
        size: file.size || 0,
        uri: file.uri,
        date: new Date().toISOString(),
        base64,
        source: 'device',
      };
    } catch (e) {
      devLog('DocumentPicker: failed to read file', e);
      return null;
    }
  };

  const mergeNewFilesIntoState = (newObjects: any[]) => {
    if (!newObjects.length) return;

    shouldSyncToFormikRef.current = true;
    setFileResponses((prev: any[]) => {
      const p = propsRef.current;
      return p.multiple
        ? [...prev, ...newObjects]
        : [newObjects[newObjects.length - 1]];
    });
  };

  const convertToBase64 = async (file: any) => {
    const fileObject = await buildFileResponseObject(file);
    if (!fileObject) return;
    mergeNewFilesIntoState([fileObject]);
  };

  const handleDocumentSelection = async () => {
    try {
      const response: any = await pick({
        allowMultiSelection: !!props.multiple,
      });

      devLog(response, 'Response on Pick');

      if (!response?.length) return;

      setShowActionsBtns(false);

      const built: any[] = [];
      for (const file of response) {
        const obj = await buildFileResponseObject(file);
        if (obj) built.push(obj);
      }
      mergeNewFilesIntoState(built);
    } catch (err) {
      devLog(err);
    }
  };

  const openGallary = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: props.multiple ? 0 : 1,
      quality: 0.2, // Compress to reduce file size; adjust as needed.
    });

    if (result?.assets?.length) {
      setShowActionsBtns(false);

      const built: any[] = [];
      for (const asset of result.assets) {
        const file = {
          ...asset,
          name: asset.fileName,
        };
        const obj = await buildFileResponseObject(file);
        if (obj) built.push(obj);
      }
      mergeNewFilesIntoState(built);
    }
  };

  const ensureAndroidCameraPermission = async () => {
    if (Platform.OS !== 'android') return true;

    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA,
      {
        title: 'Camera Permission',
        message: 'We need camera access to take a photo.',
        buttonPositive: 'OK',
        buttonNegative: 'Cancel',
      },
    );

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  };

  const openCamera = async () => {
    try {
      const hasPermission = await ensureAndroidCameraPermission();
      if (!hasPermission) {
        openSnackBar('Camera permission denied', false, true);
        return;
      }

      setShowActionsBtns(false);

      const result = await launchCamera({
        mediaType: 'photo',
        saveToPhotos: false,
        quality: 0.2, // Compress to reduce file size; adjust as needed.
      });

      if (result.didCancel) return;

      if (result.errorCode) {
        openSnackBar(
          result.errorMessage || 'Could not open camera',
          false,
          true,
        );
        return;
      }

      if (result?.assets?.length) {
        const asset = result.assets[0];

        const file = {
          ...asset,
          name: asset.fileName,
        };

        await convertToBase64(file);
      }
    } catch {
      openSnackBar('Something went wrong while using the camera', false, true);
    }
  };

  const removeFile = (index: number) => {
    shouldSyncToFormikRef.current = true;
    setFileResponses(prev => prev.filter((_, i) => i !== index));
  };

  const prepareFileUri = (file?: { uri?: string; type?: string }) => {
    if (!file?.uri) return { finalUri: null };

    const isImage = !!file.type && file.type.startsWith('image/');

    if (!isImage) {
      return { finalUri: null };
    }

    return { finalUri: file.uri };
  };

  const handlePreview = async (file: any) => {
    if (props.onEyeIconPress) {
      props.onEyeIconPress(file);
      return;
    }

    if (!file?.uri && !file?.base64) return;

    let filePath = file.uri;

    if (!filePath && file.base64) {
      const extension = file?.type?.includes('pdf') ? 'pdf' : 'jpg';

      filePath = `${RNFS.CachesDirectoryPath}/preview_${Date.now()}.${extension}`;

      await RNFS.writeFile(filePath, file.base64, 'base64');
    }

    await FileViewer.open(filePath);
  };

  const handleDownload = async (file: any) => {
    downloadFile(
      file.base64 ? 'base64' : 'url',
      file.name,
      file.type,
      file.uri,
      file.base64,
      dispatch,
    );
  };

  return {
    checkDocumentOptions,
    handleDocumentSelection,
    openGallary,
    openCamera,
    prepareFileUri,
    showActionsBtns,
    fileResponses,
    setShowActionsBtns,
    removeFile,
    handlePreview,
    handleDownload,
  };
};
