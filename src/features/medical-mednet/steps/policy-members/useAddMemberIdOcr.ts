import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraDevice,
  useCameraDevices,
} from 'react-native-vision-camera';
import { pick } from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import {
  openSnackBar,
  isOcrAccuracyTooLow,
  openOcrAccuracyWarning,
  normalizeDateOfBirthInput,
} from '@/shared/utils/helpers';
import { InvokeDataSourceWithFiles } from '@/shared/api/apiInvoker';
import { DataSourcesIds } from '@/shared/config/env';
import { FileAttachment } from '@/features/travel';
import { devLog } from '@/shared/utils/logger';
import {
  IDSide,
  IDSideSlotFile,
} from '@/features/medical-mednet/steps/personal-info/MethodSelectionStep/useMedicalPersonalInfoStep1';

/**
 * Stages of the "Add Family Member" sheet. `select` and the OCR stages are
 * skipped in edit mode, which opens directly on `form`.
 */
export type AddMemberStage = 'select' | 'sides' | 'camera' | 'form';

/** Fill methods, matching the personal-info step's method ids. */
export const ADD_MEMBER_METHOD_SCAN = 1;
export const ADD_MEMBER_METHOD_UPLOAD = 2;
export const ADD_MEMBER_METHOD_MANUAL = 3;

export type MemberOcrSeed = {
  fullName: string;
  nationalId: string;
  /** Gender id ('1' Male / '2' Female) so it maps onto the select's listKey. */
  gender: string;
  dateOfBirth: string;
};

/**
 * Same normalisation as the personal-info step: gender comes back either
 * bilingually ("Male/ذكر") or as a bare MRZ "M"/"F". Female is tested first
 * because "FEMALE" contains "MALE".
 */
function normalizeGender(value: any): string {
  if (!value) return '';
  const v = String(value).trim().toUpperCase();
  if (/FEMALE|^F$|انثى|أنثى/.test(v)) return '2';
  if (/MALE|^M$|ذكر/.test(v)) return '1';
  return '';
}

function normalizeExtractionResponse(res: any): MemberOcrSeed {
  // scanDocument nests the extracted fields under content.data; older
  // Upload_ID shapes exposed them at the top level.
  const data =
    res?.content?.content?.data ?? res?.content?.data ?? res?.data ?? res ?? {};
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
    // OCR returns the DOB as printed on the card (`dd/mm/yyyy`), while the date
    // picker produces local `YYYY-MM-DDTHH:mm:ss`. InsertMember sends the form
    // value straight through as `BirthDate` (and derives `HijriBirthDate` from
    // it), so normalise here or the raw slash date is rejected by the API.
    dateOfBirth: normalizeDateOfBirthInput(dateOfBirth),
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

export function useAddMemberIdOcr(startOnForm: boolean) {
  const devices = useCameraDevices();
  const cameraRef = useRef<Camera>(null);

  const backCamera: CameraDevice | undefined = useMemo(
    () => devices.find(d => d.position === 'back'),
    [devices],
  );

  const [stage, setStage] = useState<AddMemberStage>(
    startOnForm ? 'form' : 'select',
  );
  const [method, setMethod] = useState<number>(ADD_MEMBER_METHOD_SCAN);
  const [activeSide, setActiveSide] = useState<IDSide>('front');
  const [frontFile, setFrontFile] = useState<IDSideSlotFile | null>(null);
  const [backFile, setBackFile] = useState<IDSideSlotFile | null>(null);
  const [ocrSeed, setOcrSeed] = useState<MemberOcrSeed | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  // `isBusy` only applies on the next render, so rapid taps could otherwise
  // fire the OCR call more than once.
  const isBusyRef = useRef(false);

  const setBusy = (value: boolean) => {
    isBusyRef.current = value;
    setIsBusy(value);
  };

  /** Reset back to method selection (add mode) or straight to the form (edit). */
  const reset = useCallback((toForm: boolean) => {
    setBusy(false);
    setStage(toForm ? 'form' : 'select');
    setMethod(ADD_MEMBER_METHOD_SCAN);
    setActiveSide('front');
    setFrontFile(null);
    setBackFile(null);
    setOcrSeed(null);
  }, []);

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
      devLog('Add member capture failed', e);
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
      // with DocumentType + Front + Back files, same as the personal-info step.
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
        openSnackBar(
          'Could not read the document, please try again',
          false,
          true,
        );
        return;
      }

      // Low accuracy means the photo was unreadable, not that the data is
      // wrong: warn and let the user retake instead of populating the form.
      if (isOcrAccuracyTooLow(res)) {
        openOcrAccuracyWarning();
        return;
      }

      setOcrSeed(normalizeExtractionResponse(res));
      setStage('form');
    } catch (e) {
      devLog('Add member OCR scan failed', e);
      openSnackBar('Something went wrong', false, true);
    } finally {
      setBusy(false);
    }
  };

  const continueFromSelection = () => {
    if (isBusyRef.current) return;

    if (
      method === ADD_MEMBER_METHOD_SCAN ||
      method === ADD_MEMBER_METHOD_UPLOAD
    ) {
      setFrontFile(null);
      setBackFile(null);
      setStage('sides');
      return;
    }

    // Manual
    setOcrSeed(null);
    setStage('form');
  };

  return {
    cameraRef,
    backCamera,
    stage,
    method,
    setMethod,
    activeSide,
    frontFile,
    backFile,
    ocrSeed,
    isBusy,
    reset,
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
