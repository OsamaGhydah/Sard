import { MutableRefObject } from 'react';
import { ControlsFields } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';

export type RegisterStepOnSubmitPayload = {
  userName: string;
  fullName: string;
  dateOfBirth: string;
  mobileNo: string;
  email: string;
};

export type UseRegisterStepArgs = {
  onSubmit: (payload: RegisterStepOnSubmitPayload) => void;
};

export type UseRegisterStepReturn = {
  formControls: ControlsFields[];
  formikRef: MutableRefObject<any>;
  onSubmit: (values: any, isValid: boolean) => void;
};
