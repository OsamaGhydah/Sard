import { BaseStepProps, FileAttachment } from '@/features/motor-new/types';

export interface StepProps extends BaseStepProps {
  backFunc: any;
  continueFunc: any;
  setStepDesciption?: (text: string) => void;
  getDataMethod: number;
  setGetDataMethod: (method: number) => void;
  userData?: any;
  setUserData?: any;
}

export type LicenseSide = 'front' | 'back';
export type LicenseStepStage = 'select' | 'sides' | 'camera';
export type LicenseSideSlotFile = FileAttachment & { uri: string; side?: LicenseSide };

export interface UsePersonalInformationStep1Args {
  props: StepProps;
}

export interface UsePersonalInformationStep1Return {
  cameraRef: any;
  backCamera: any;
  stage: LicenseStepStage;
  activeSide: LicenseSide;
  frontFile: LicenseSideSlotFile | null;
  backFile: LicenseSideSlotFile | null;
  isBusy: boolean;
  closeCamera: () => void;
  captureFromCamera: () => Promise<void>;
  startCaptureForSide: (side: LicenseSide) => Promise<void>;
  pickForSide: (side: LicenseSide) => Promise<void>;
  removeSide: (side: LicenseSide) => void;
  confirmSidesAndContinue: () => Promise<void>;
  continueFromSelection: (method: number) => void;
  goBackToSelect: () => void;
}
