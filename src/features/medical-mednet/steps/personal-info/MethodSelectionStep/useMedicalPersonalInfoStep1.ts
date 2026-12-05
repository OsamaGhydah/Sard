import { useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraDevice,
  useCameraDevices,
} from 'react-native-vision-camera';
import uuid from 'react-native-uuid';
import { pick } from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import {
  openSnackBar,
  isOcrAccuracyTooLow,
  openOcrAccuracyWarning,
} from '@/shared/utils/helpers';
import { InvokeDataSourceWithFiles } from '@/shared/api/apiInvoker';
import { DataSourcesIds } from '@/shared/config/env';
import { FileAttachment } from '@/features/travel';
import { MethodSelectionStepProps } from '@/features/medical-mednet/steps/personal-info/MethodSelectionStep/MethodSelectionStep.types';
import { devLog } from '@/shared/utils/logger';

export type IDSide = 'front' | 'back';
export type IDStepStage = 'select' | 'sides' | 'camera';
export type IDSideSlotFile = FileAttachment & { uri: string };

type ExtractedPersonalInfo = {
  fullName?: string;
  nationalId?: string;
  gender?: string;
  dateOfBirth?: string;
};

// Returns the gender id expected by the form's select (1 = Male, 2 = Female),
// matching the `gender` list in ../../Constants. Falls back to '' so the form
// can apply its own default.
function normalizeGender(value: any): string {
  if (!value) return '';
  // OCR returns gender bilingually ("Male/ذكر", "Female/انثى") and the MRZ
  // returns a bare "M"/"F", so match on content rather than equality.
  // Female is tested first, since "FEMALE" contains "MALE".
  const v = String(value).trim().toUpperCase();
  if (/FEMALE|^F$|انثى|أنثى/.test(v)) return '2';
  if (/MALE|^M$|ذكر/.test(v)) return '1';
  return '';
}

function normalizeExtractionResponse(res: any): ExtractedPersonalInfo {
  // The scanDocument (OCR) endpoint nests the extracted fields under
  // content.data; older Upload_ID shapes exposed them at the top level.
  const data =
    res?.content?.content?.data ??
    res?.content?.data ??
    res?.data ??
    res ??
    {};
  const front = res?.front_data ?? {};

  const fullName =
    data.full_name_en ||
    data.full_name_ar ||
    data.PassportHolderName ||
    front.PassportHolderName ||
    data.FullName ||
    front.FullName ||
    data.FULL_NAME ||
    front.FULL_NAME ||
    data.fullName ||
    front.fullName ||
    '';

  const nationalId =
    data.national_no ||
    data.national_number ||
    data.PassportHolderNationalID ||
    front.PassportHolderNationalID ||
    data.National_ID ||
    front.National_ID ||
    data.NID ||
    front.NID ||
    data.NATIONAL_ID ||
    front.NATIONAL_ID ||
    data.nationalId ||
    front.nationalId ||
    '';

  const dateOfBirth =
    data.date_of_birth ||
    data.PassportHolderBirthDate ||
    front.PassportHolderBirthDate ||
    data.BirthDate ||
    front.BirthDate ||
    data.DATE_OF_BIRTH ||
    front.DATE_OF_BIRTH ||
    data.DOB ||
    front.DOB ||
    data.dateOfBirth ||
    front.dateOfBirth ||
    '';

  const gender = normalizeGender(
    data.gender ||
      data.PassportHolderGender ||
      front.PassportHolderGender ||
      data.Gender ||
      front.Gender ||
      '',
  );

  return {
    fullName,
    nationalId,
    dateOfBirth,
    gender,
  };
}

async function fileToBase64Attachment(file: {
  uri: string;
  name?: string;
  type?: string;
}): Promise<FileAttachment> {
  const base64 = await RNFS.readFile(file.uri, 'base64');
  const sizeInBytes = Math.ceil((base64.length * 3) / 4);
  return {
    fileName: '',
    side: '',
    base64,
    documentType: file.type,
    name: file.name,
    size: sizeInBytes,
    type: file.type,
  };
}

export function useMedicalPersonalInfoStep1(props: MethodSelectionStepProps) {
  const devices = useCameraDevices();
  const cameraRef = useRef<Camera>(null);
  const selectedMethodRef = useRef<number>(props.getDataMethod);

  const backCamera: CameraDevice | undefined = useMemo(
    () => devices.find(d => d.position === 'back'),
    [devices],
  );

  const [stage, setStage] = useState<IDStepStage>('select');
  const [activeSide, setActiveSide] = useState<IDSide>('front');
  const [frontFile, setFrontFile] = useState<IDSideSlotFile | null>(null);
  const [backFile, setBackFile] = useState<IDSideSlotFile | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  // `isBusy` only applies on the next render, so rapid taps could otherwise
  // fire the OCR call (and the step advance) more than once.
  const isBusyRef = useRef(false);

  const sessionId = useMemo(() => uuid.v4(), []);

  const setBusy = (value: boolean) => {
    isBusyRef.current = value;
    setIsBusy(value);
    props.setIsLoading(value);
  };

  const requestCameraPermission = async (): Promise<boolean> => {
    const status = Camera.getCameraPermissionStatus();
    if (status === 'granted') return true;
    const next = await Camera.requestCameraPermission();
    return next === 'granted';
  };

  const setSlotForSide = (side: IDSide, file: IDSideSlotFile | null) => {
    if (side === 'front') setFrontFile(file);
    else setBackFile(file);
  };

  const startCaptureForSide = async (side: IDSide) => {
    const granted = await requestCameraPermission();
    if (!granted) return;
    setActiveSide(side);
    setStage('camera');
  };

  const closeCamera = () => setStage('sides');

  const goBackToSelect = () => {
    setStage('select');
    setFrontFile(null);
    setBackFile(null);
  };

  const removeSide = (side: IDSide) => setSlotForSide(side, null);

  const getFillMethodLabel = (method: number) =>
    method === 1 ? 'Scan' : method === 2 ? 'Upload' : 'Manual';

  const attachAndPersist = (attachments: FileAttachment[]) => {
    props.setAdditionalDetails((prev: any) => ({
      ...prev,
      // idFiles: attachments,
      fillMethod: getFillMethodLabel(selectedMethodRef.current),
      personalDetails: {
        ...(prev?.personalDetails ?? prev?.personalInfo),
        // idFiles: attachments,
      },
    }));
  };

  const applyExtractionResult = (res: any) => {
    const extracted = normalizeExtractionResponse(res);
    props.setUserData((prev: any) => ({
      ...prev,
      fullName: extracted.fullName ?? '',
      nationalId: extracted.nationalId ?? '',
      gender: extracted.gender ?? '',
      dateOfBirth: extracted.dateOfBirth ?? '',
    }));
  };

  const uploadAndExtract = async (file: {
    uri: string;
    name?: string;
    type?: string;
    side?: IDSide;
  }) => {
    const formData = new FormData();
    formData.append(
      'obj',
      JSON.stringify({ session_id: sessionId, side: file.side ?? 'front' }),
    );
    formData.append('file', {
      uri: file.uri,
      type: file.type || 'application/octet-stream',
      name: file.name || 'document',
    } as any);

    const res: any = await InvokeDataSourceWithFiles(
      DataSourcesIds.Upload_ID,
      formData,
    );
    applyExtractionResult(res);
  };

  const captureFromCamera = async () => {
    if (isBusyRef.current) return;
    if (!cameraRef.current) return;
    try {
      setBusy(true);

      const photo = await cameraRef.current.takePhoto({ flash: 'off' });
      const file = {
        uri: `file://${photo.path}`,
        type: 'image/jpeg',
        name: `id-${activeSide}.jpg`,
      };

      const attachment = await fileToBase64Attachment(file);
      setSlotForSide(activeSide, {
        ...attachment,
        side: activeSide,
        fileName: file.name,
        uri: file.uri,
      });

      setStage('sides');
    } catch (e) {
      devLog('Medical capture failed', e);
      openSnackBar('Something went wrong', false, true);
    } finally {
      setBusy(false);
    }
  };

  const pickForSide = async (side: IDSide) => {
    if (isBusyRef.current) return;
    try {
      setActiveSide(side);
      setBusy(true);

      const response: any = await pick({ presentationStyle: 'fullScreen' });
      const file = response?.[0];
      if (!file?.uri) {
        openSnackBar('upload files first', false, true);
        return;
      }

      const attachment = await fileToBase64Attachment({
        uri: file.uri,
        type: file.type,
        name: file.name,
      });
      setSlotForSide(side, {
        ...attachment,
        side,
        fileName: file.name,
        uri: file.uri,
      });
    } catch (e: any) {
      // user cancel is fine
      if (
        String(e?.message ?? '')
          .toLowerCase()
          .includes('cancel')
      )
        return;
      devLog(e);
      openSnackBar('Something went wrong', false, true);
    } finally {
      setBusy(false);
    }
  };

  const confirmSidesAndContinue = async () => {
    if (isBusyRef.current) return;
    if (!frontFile || !backFile) {
      openSnackBar('Please add both front and back images', false, true);
      return;
    }

    try {
      setBusy(true);

      // OCR scan: POST multipart form-data to InvokeWithFiles/{scanDocument}
      // with DocumentType + Front + Back files (see /InvokeWithFiles/71).
      const formData = new FormData();
      formData.append('DocumentType', '2');
      formData.append('Front', {
        uri: frontFile.uri,
        type: frontFile.type || 'image/jpeg',
        name: frontFile.fileName || 'front.jpg',
      } as any);
      formData.append('Back', {
        uri: backFile.uri,
        type: backFile.type || 'image/jpeg',
        name: backFile.fileName || 'back.jpg',
      } as any);

      const res: any = await InvokeDataSourceWithFiles(
        DataSourcesIds.scanDocument,
        formData,
      );

      if (res?.success === false || res?.content?.success === false) {
        openSnackBar('Could not read the document, please try again', false, true);
        return;
      }

      // Low accuracy means the photo was unreadable, not that the data is
      // wrong: warn and let the user retake instead of populating the form.
      if (isOcrAccuracyTooLow(res)) {
        openOcrAccuracyWarning();
        return;
      }

      applyExtractionResult(res);
      attachAndPersist([frontFile, backFile]);
      props.goToFormStep();
    } catch (e) {
      devLog('Medical OCR scan failed', e);
      openSnackBar('Something went wrong', false, true);
    } finally {
      setBusy(false);
    }
  };

  const continueFromSelection = async (method: number) => {
    if (isBusyRef.current) return;
    selectedMethodRef.current = method;
    // Persist chosen method so form can adjust required fields.
    props.setAdditionalDetails((prev: any) => ({
      ...prev,
      fillMethod: getFillMethodLabel(method),
    }));

    if (method === 1 || method === 2) {
      setFrontFile(null);
      setBackFile(null);
      setStage('sides');
      return;
    }

    // Manual
    props.setUserData({});
    props.goToFormStep();
  };

  return {
    cameraRef,
    backCamera,
    stage,
    activeSide,
    frontFile,
    backFile,
    isBusy,
    closeCamera,
    captureFromCamera,
    startCaptureForSide,
    pickForSide,
    removeSide,
    confirmSidesAndContinue,
    continueFromSelection,
    goBackToSelect,
  };
}
