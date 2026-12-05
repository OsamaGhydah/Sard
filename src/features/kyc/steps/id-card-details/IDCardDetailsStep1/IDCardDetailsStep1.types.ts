import { BaseStepProps } from '@/features/kyc/types';

export interface StepProps extends BaseStepProps {
  backFunc: any;
  continueFunc: any;
  setStepDesciption?: (text: string) => void;
  getDataMethod: number;
  setGetDataMethod: (method: number) => void;
  userData?: any;
  setUserData?: any;
}

export type PassportFile = {
  uri: string;
  type: string;
  name: string;
};

export interface UseIDCardDetails1Args {
  props: StepProps;
}

export interface UseIDCardDetails1Return {
  cameraRef: any;
  backCamera: any;
  isCameraOpen: boolean;
  isBusy: boolean;
  closeCamera: () => void;
  captureFromCamera: () => Promise<void>;
  continueFromSelection: (method: number) => void;
}
