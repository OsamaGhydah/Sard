import { BaseStepProps } from '@/features/motor-new/types';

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
}

export type UseTripDetailsArgs = {
  props: StepProps;
};

export type UseTripDetailsReturn = {
  onSubmit: (value: any, isValed: boolean) => void;
  onFormSubmit: () => void;
  formKey: string;
  formControls: any[];
  extraFunctions: any;
  extraComponent: any;
  formRef: any;
};
