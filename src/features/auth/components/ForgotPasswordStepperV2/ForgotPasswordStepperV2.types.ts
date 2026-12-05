// 1 Identify -> 2 OTP method -> 3 OTP code -> 4 New password -> 5 Success
export enum ForgotPasswordStepsEnum {
  IDENTIFY = 1,
  SEND_CODE = 2,
  VERIFY_CODE = 3,
  NEW_PASSWORD = 4,
  SUCCESS = 5,
}

export type ForgotPasswordForm = {
  username: string;
  provider: number;
  code: string;
};

export type UseForgotPasswordStepperReturn = {
  activeStep: ForgotPasswordStepsEnum;
  form: ForgotPasswordForm;
  userInfo: any;
  isLoading: boolean;
  goBack: () => void;
  goToLogin: () => void;
  handleIdentifySubmit: (username: string) => Promise<void>;
  handleSendCodeSubmit: (provider: number) => Promise<void>;
  handleVerifySubmit: (code: string) => Promise<void>;
  handleNewPasswordSubmit: (
    password: string,
    confirmPassword: string,
  ) => Promise<void>;
  resendCode: () => Promise<boolean>;
};
