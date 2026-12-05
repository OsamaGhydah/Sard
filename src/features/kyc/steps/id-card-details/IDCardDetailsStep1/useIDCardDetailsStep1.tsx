import { useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraDevice,
  useCameraDevices,
} from 'react-native-vision-camera';
import {
  pick,
  isErrorWithCode,
  errorCodes,
} from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import { DataSourcesIds } from '@/shared/config/env';
import { InvokeDataSourceWithFiles } from '@/shared/api/apiInvoker';
import {
  openSnackBar,
  isOcrAccuracyTooLow,
  openOcrAccuracyWarning,
} from '@/shared/utils/helpers';
import { FileAttachment } from '@/features/kyc/types';
import { buildKycPrefill, extractPassportOcr } from '@/features/kyc/helpers/kycPrefill';
import { devLog } from '@/shared/utils/logger';
import {
  PassportFile,
  UseIDCardDetails1Args,
  UseIDCardDetails1Return,
} from '@/features/kyc/steps/id-card-details/IDCardDetailsStep1/IDCardDetailsStep1.types';

const getFillMethodLabel = (method: number) =>
  method === 1 ? 'Scan' : method === 2 ? 'Upload' : 'Manual';

export const useIDCardDetails1 = ({
  props,
}: UseIDCardDetails1Args): UseIDCardDetails1Return => {
  const devices = useCameraDevices();
  const cameraRef = useRef<Camera>(null);
  const backCamera: CameraDevice | undefined = useMemo(
    () => devices.find(d => d.position === 'back'),
    [devices],
  );

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const openCamera = async () => {
    const status = Camera.getCameraPermissionStatus();
    const granted =
      status === 'granted' ||
      (await Camera.requestCameraPermission()) === 'granted';
    if (granted) setIsCameraOpen(true);
  };

  const closeCamera = () => setIsCameraOpen(false);

  // Passport OCR: DocumentType = 1 (passport) + a single Front image.
  const scanPassport = async (file: PassportFile) => {
    const formData = new FormData();
    formData.append('DocumentType', '1');
    formData.append('Front', file as any);

    const res: any = await InvokeDataSourceWithFiles(
      DataSourcesIds.scanDocument,
      formData,
    );

    if (res?.success === false || res?.content?.success === false) {
      openSnackBar('Could not read the passport, please try again', false, true);
      return;
    }
    if (isOcrAccuracyTooLow(res)) {
      openOcrAccuracyWarning();
      return;
    }

    const base64 = await RNFS.readFile(file.uri, 'base64');
    const passportFile: FileAttachment = {
      base64,
      documentType: file.type,
      name: file.name,
      size: Math.ceil((base64.length * 3) / 4),
      type: file.type,
    };

    props.setAdditionalDetails?.((prev: any) => ({
      ...prev,
      idFiles: [passportFile],
      fillMethod: getFillMethodLabel(props.getDataMethod),
    }));
    props.setUserData?.(
      buildKycPrefill(props.additionalDetails, extractPassportOcr(res)),
    );
    closeCamera();
    props.continueFunc();
  };

  const runBusy = async (task: () => Promise<void>) => {
    try {
      setIsBusy(true);
      props.setIsLoading(true);
      await task();
    } catch (e) {
      if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED) return;
      devLog('Passport OCR failed', e);
      openSnackBar('Something went wrong', false, true);
    } finally {
      setIsBusy(false);
      props.setIsLoading(false);
    }
  };

  const captureFromCamera = () =>
    runBusy(async () => {
      if (!cameraRef.current) return;
      const photo = await cameraRef.current.takePhoto({ flash: 'off' });
      await scanPassport({
        uri: `file://${photo.path}`,
        type: 'image/jpeg',
        name: 'passport.jpg',
      });
    });

  const pickPassport = () =>
    runBusy(async () => {
      const [file]: any = await pick({ presentationStyle: 'fullScreen' });
      if (!file?.uri) return;
      await scanPassport({
        uri: file.uri,
        type: file.type || 'image/jpeg',
        name: file.name || 'passport.jpg',
      });
    });

  const continueFromSelection = (method: number) => {
    if (method === 1) {
      openCamera();
      return;
    }
    if (method === 2) {
      pickPassport();
      return;
    }

    props.setAdditionalDetails?.((prev: any) => ({
      ...prev,
      fillMethod: getFillMethodLabel(method),
    }));
    props.setUserData?.(buildKycPrefill(props.additionalDetails));
    props.continueFunc();
  };

  return {
    cameraRef,
    backCamera,
    isCameraOpen,
    isBusy,
    closeCamera,
    captureFromCamera,
    continueFromSelection,
  };
};
