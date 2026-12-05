import { BaseStepProps } from '@/features/kyc/types';

export interface StepProps extends BaseStepProps {
  setStepDesciption?: (text: string) => void;
  continueFunc: () => void;

  backFunc?: any;
  getDataMethod?: any;
  setGetDataMethod?: any;
  setIsLoading: any;
  additionalDetails: any;
  setAdditionalDetails: any;
  userData?: any;
  setUserData?: any;
  fromMotor?: boolean;
}

export type UseTripDetailsArgs = {
  props: StepProps;
};

export type UseTripDetailsReturn = {
  onSubmit: (value: any, isValed: boolean) => Promise<void>;
  onFormSubmit: () => Promise<void>;
  formKey: string;
  formControls: any[];
  formRef: any;
  extraFunctions: any;
  extraComponent: any;
};
