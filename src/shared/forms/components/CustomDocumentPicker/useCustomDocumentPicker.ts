import useRTLDirection from '@/shared/hooks/useRTL';
import {
  CustomDocumentPickerPropsType,
  FileCheckResult,
} from '@/shared/forms/components/CustomDocumentPicker/CustomDocumentPicker.types';
import { useDispatch } from 'react-redux';
import { useState } from 'react';
import { downloadFile, openSnackBar } from '@/shared/utils/helpers';
import RNFS from 'react-native-fs';
import { pick } from '@react-native-documents/picker';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { devLog } from '@/shared/utils/logger';

export const useCustomDocumentPicker = (
  props: CustomDocumentPickerPropsType,
) => {
  const [showActionsBtns, setShowActionsBtns] = useState(false);
  const dispatch = useDispatch();
  const [fileResponse, setFileResponse] = useState<any>(null);
  const [fileResponseBase64, setFileResponseBase64] = useState<any>(
    props.fileParentResponse,
  );

  const downloadAttacment = (val: any) => {
    const fileWithPath = val.name.split('.');
    const fileName = fileWithPath[0];
    const extenstion = fileWithPath[1];
    //
    // downloadFile(dispatch, 'url', fileName, extenstion, val.DOCUMENT_PATH);
    downloadFile(
      dispatch,
      'base64',
      fileName,
      extenstion,
      '',
      val.DOCUMENT_PATH,
    );
  };

  const cancelAttacment = async (val: any) => {
    if (props.fileParentResponse && props.onCancelAttacment) {
      await props.onCancelAttacment(val);
    }
    setFileResponse(null);
    setFileResponseBase64(null);
    props.setFieldValue(props.item.controlName, '');
  };

  const getFileBase64 = (fileValue: any) => {
    if (!fileValue) return null;
    if (typeof fileValue === 'string') return fileValue;

    return (
      fileValue.base64 ??
      fileValue.attachmentFile ??
      fileValue.DOCUMENT_PATH ??
      fileValue.documenT_PATH ??
      null
    );
  };

  const convertToBase64 = async (uplodFile: any) => {
    const convertedFiles: any = [];
    const currentDate = new Date().toISOString();
    try {
      const file: any = uplodFile;
      if (file.DOCUMENT_PATH) {
        return;
      }
      const fileUri = file.uri; // Replace with the actual path to your file
      const base64 = await RNFS.readFile(fileUri, 'base64');
      const fileDetails = {
        attachmentFile: base64,
        strFileName: file.name,
        oattachmentS_DOL: {
          name: file.name,
          documenT_PATH: fileUri,
          objecT_TYPE: 2,
          objecT_ID: 123,
          iS_SHARED: 1,
          createdBy: 'MIAPI',
          creationDate: currentDate,
        },
      };

      convertedFiles.push(fileDetails);
      setFileResponseBase64(fileDetails);
      const fieldValue = props.storeFileObjectWithBase64
        ? {
            name: fileDetails.strFileName,
            base64: fileDetails.attachmentFile,
          }
        : props.storeFileNameOnly
          ? fileDetails.strFileName
          : fileDetails.attachmentFile;

      props.setFieldValue(props.item.controlName, fieldValue);
      // PUSH ..
    } catch (error) {
      devLog('Error reading file:', error);
    }
  };

  const checkDocumentOptions = () => {
    if (props.enableTakePhotos || props.enableGallaryAccess) {
      setShowActionsBtns(true);
    } else {
      handleDocumentSelection();
    }
  };

  async function handleDocumentSelection() {
    try {
      const response: any = await pick({
        presentationStyle: 'fullScreen',
      });
      setFileResponse(response[0]);
      setShowActionsBtns(false);
      if (!response[0]) {
        openSnackBar('upload files first', false, true);
        return;
      }
      await convertToBase64(response[0]);
      if (props.SecondaryButtonFunction) {
        props.SecondaryButtonFunction(response[0]);
      }
    } catch (err) {
      devLog(err);
    }
  }

  const openGallary = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        includeBase64: false,
        maxHeight: 2000,
        maxWidth: 2000,
        selectionLimit: 0,
      });
      if (result) {
        const photosArray: any = result?.assets?.length
          ? result.assets.map(el => {
              const element: any = {
                ...el,
                name: el.fileName,
                fromGallary: true,
              };
              return (el = element);
            })
          : [];
        setFileResponse(photosArray[0]);
        setShowActionsBtns(false);
      }
    } catch (err: any) {
      devLog(err);
      openSnackBar('Somthing went wrong while uploading photos', false, true);
    }
  };

  const openCamera = async () => {
    try {
      const result = await launchCamera({
        mediaType: 'photo',
        includeBase64: false,
        maxHeight: 2000,
        maxWidth: 2000,
      });
      if (result) {
        const photosArray: any = result?.assets?.length
          ? result.assets.map(el => {
              const element: any = {
                ...el,
                name: el.fileName?.slice(-31),
                fromGallary: true,
              };
              return (el = element);
            })
          : [];
        setFileResponse(photosArray[0]);
        setShowActionsBtns(false);
      }
    } catch (err) {
      openSnackBar(
        'Somthing went wrong while uploading photos using camera',
        false,
        true,
      );
    }
  };

  const layoutDirection = useRTLDirection();

  const isBase64 = (str: string) => {
    if (!str) return false;

    if (/^(http|https|file|content):\/\//.test(str)) return false;
    if (str.startsWith('data:')) return true;

    const base64Prefixes = ['/9j/', 'iVBORw0KG', 'JVBERi0'];
    if (base64Prefixes.some(prefix => str.startsWith(prefix))) return true;

    return false;
  };

  const prepareFileUri = (
    fileResponse?: { uri?: string },
    fileParentResponse?: any,
  ): FileCheckResult => {
    if (!fileResponse && !fileParentResponse) {
      return {
        finalUri: null,
        isImage: false,
        fileType: null,
        isFile: false,
      };
    }

    if (fileResponse?.uri) {
      return {
        finalUri: fileResponse.uri,
        isImage: true,
        fileType: 'image/*',
        isFile: true,
      };
    }

    const fileParentBase64 = getFileBase64(fileParentResponse);

    if (fileParentBase64 && isBase64(fileParentBase64)) {
      if (fileParentBase64.startsWith('data:')) {
        const match = fileParentBase64.match(/data:(.*?);base64/);
        const type = match ? match[1] : null;
        return {
          finalUri: fileParentBase64,
          isImage: type?.startsWith('image/') ?? false,
          fileType: type,
          isFile: true,
        };
      }

      if (fileParentBase64.startsWith('/9j/')) {
        return {
          finalUri: `data:image/jpeg;base64,${fileParentBase64}`,
          isImage: true,
          fileType: 'image/jpeg',
          isFile: true,
        };
      }
      if (fileParentBase64.startsWith('iVBORw0KG')) {
        return {
          finalUri: `data:image/png;base64,${fileParentBase64}`,
          isImage: true,
          fileType: 'image/png',
          isFile: true,
        };
      }
      if (
        fileParentBase64.startsWith('R0lGODdh') ||
        fileParentBase64.startsWith('R0lGODlh')
      ) {
        return {
          finalUri: `data:image/gif;base64,${fileParentBase64}`,
          isImage: true,
          fileType: 'image/gif',
          isFile: true,
        };
      }
      if (fileParentBase64.startsWith('UklGR')) {
        return {
          finalUri: `data:image/webp;base64,${fileParentBase64}`,
          isImage: true,
          fileType: 'image/webp',
          isFile: true,
        };
      }

      return {
        finalUri: 'https://cdn-icons-png.flaticon.com/512/337/337946.png',
        isImage: false,
        fileType: 'application/octet-stream',
        isFile: true,
      };
    }

    return {
      finalUri: null,
      isImage: false,
      fileType: null,
      isFile: false,
    };
  };

  return {
    downloadAttacment,
    cancelAttacment,
    convertToBase64,
    checkDocumentOptions,
    handleDocumentSelection,
    openGallary,
    openCamera,
    layoutDirection,
    isBase64,
    prepareFileUri,
    showActionsBtns,
    fileResponse,
    fileResponseBase64,
  };
};
