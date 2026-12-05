import { useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraDevice,
  useCameraDevices,
} from 'react-native-vision-camera';
import uuid from 'react-native-uuid';
import { pick } from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import { openSnackBar } from '@/shared/utils/helpers';
import { FileAttachment } from '@/features/motor-new/types';
import { devLog } from '@/shared/utils/logger';
import {
  LicenseSide,
  LicenseSideSlotFile,
  LicenseStepStage,
  UsePersonalInformationStep1Args,
  UsePersonalInformationStep1Return,
} from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep1/VehicleDetailsStep1.types';

async function fileToBase64Attachment(file: {
  uri: string;
  name?: string;
  type?: string;
}): Promise<FileAttachment> {
  const base64 = await RNFS.readFile(file.uri, 'base64');
  const sizeInBytes = Math.ceil((base64.length * 3) / 4);
  return {
    base64,
    documentType: file.type,
    name: file.name,
    size: sizeInBytes,
    type: file.type,
  };
}

export const usePersonalInformationStep1 = ({
  props,
}: UsePersonalInformationStep1Args): UsePersonalInformationStep1Return => {
  const devices = useCameraDevices();
  const cameraRef = useRef<Camera>(null);
  const selectedMethodRef = useRef<number>(props.getDataMethod);

  const backCamera: CameraDevice | undefined = useMemo(
    () => devices.find(d => d.position === 'back'),
    [devices],
  );

  const [stage, setStage] = useState<LicenseStepStage>('select');
  const [activeSide, setActiveSide] = useState<LicenseSide>('front');
  const [frontFile, setFrontFile] = useState<LicenseSideSlotFile | null>(null);
  const [backFile, setBackFile] = useState<LicenseSideSlotFile | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const sessionId = useMemo(() => uuid.v4(), []);

  const requestCameraPermission = async (): Promise<boolean> => {
    const status = Camera.getCameraPermissionStatus();
    if (status === 'granted') return true;
    const next = await Camera.requestCameraPermission();
    return next === 'granted';
  };

  const setSlotForSide = (side: LicenseSide, file: LicenseSideSlotFile | null) => {
    if (side === 'front') setFrontFile(file);
    else setBackFile(file);
  };

  const startCaptureForSide = async (side: LicenseSide) => {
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

  const removeSide = (side: LicenseSide) => setSlotForSide(side, null);

  const getFillMethodLabel = (method: number) =>
    method === 1 ? 'Scan' : method === 2 ? 'Upload' : 'Manual';

  const persistFiles = (attachments: FileAttachment[]) => {
    props.setAdditionalDetails?.((prev: any) => ({
      ...prev,
      idFiles: attachments,
      fillMethod: getFillMethodLabel(selectedMethodRef.current),
    }));
  };

  const captureFromCamera = async () => {
    if (!cameraRef.current) return;
    try {
      setIsBusy(true);
      props.setIsLoading(true);

      const photo = await cameraRef.current.takePhoto({ flash: 'off' });
      const file = {
        uri: `file://${photo.path}`,
        type: 'image/jpeg',
        name: `license-${activeSide}.jpg`,
      };

      const attachment = await fileToBase64Attachment(file);
      setSlotForSide(activeSide, {
        ...attachment,
        side: activeSide,
        uri: file.uri,
      });

      setStage('sides');
    } catch (e) {
      devLog('License capture failed', e);
      openSnackBar('Something went wrong', false, true);
    } finally {
      setIsBusy(false);
      props.setIsLoading(false);
    }
  };

  const pickForSide = async (side: LicenseSide) => {
    try {
      setActiveSide(side);
      setIsBusy(true);
      props.setIsLoading(true);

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
      setIsBusy(false);
      props.setIsLoading(false);
    }
  };

  const confirmSidesAndContinue = async () => {
    if (!frontFile || !backFile) {
      openSnackBar('Please add both front and back images', false, true);
      return;
    }

    try {
      setIsBusy(true);
      props.setIsLoading(true);

      // OCR scan: POST multipart form-data to InvokeWithFiles/{scanDocument}
      // with DocumentType + Front + Back files. Mocked for now.
      // const formData = new FormData();
      // formData.append('obj', JSON.stringify({ session_id: sessionId }));
      // formData.append('Front', {
      //   uri: frontFile.uri,
      //   type: frontFile.type || 'image/jpeg',
      //   name: frontFile.name || 'front.jpg',
      // } as any);
      // formData.append('Back', {
      //   uri: backFile.uri,
      //   type: backFile.type || 'image/jpeg',
      //   name: backFile.name || 'back.jpg',
      // } as any);
      // const res: any = await InvokeDataSourceWithFiles(
      //   DataSourcesIds.UploadDocument,
      //   formData,
      // );

      persistFiles([frontFile, backFile]);

      props.setUserData?.({
        PLATE_NUM: '12345',
        REGISTRATION_NUMBER: '12345',
        CHASE_NUM: '12345',
      });

      props.continueFunc();
    } catch (e) {
      devLog('License OCR scan failed', e);
      openSnackBar('Something went wrong', false, true);
    } finally {
      setIsBusy(false);
      props.setIsLoading(false);
    }
  };

  const continueFromSelection = (method: number) => {
    selectedMethodRef.current = method;
    props.setAdditionalDetails?.((prev: any) => ({
      ...prev,
      fillMethod: getFillMethodLabel(method),
    }));

    if (method === 1 || method === 2) {
      setFrontFile(null);
      setBackFile(null);
      setStage('sides');
      return;
    }

    // Manual: keep what was entered before (Back from the vehicle details).
    props.continueFunc();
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
};
