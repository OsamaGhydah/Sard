// ChangePasswordForm.InterFace.ts
import { ControlsFields } from '@/shared/forms/FormBuilder/FormBuilder.types';
import { FunctionWithParamsType } from '@/shared/types/common';

export interface ChangePasswordFormPropsType {
  onSubmit: FunctionWithParamsType;
}

export interface UseChangePasswordFormReturn {
  formControls: ControlsFields[];

  showOldPassword: boolean;
  showNewPassword: boolean;
  showConfirmPassword: boolean;

  toggleOldPasswordVisibility: () => void;
  toggleNewPasswordVisibility: () => void;
  toggleConfirmPasswordVisibility: () => void;
}

export interface UseChangePasswordFormArgs {
  passwordValidations: any[];
}
