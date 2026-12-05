export type FieldState = {
  isDisabled: boolean;
  value: string;
};

export type RegistrationFields = {
  userName: FieldState;
  dateOfBirth: FieldState;
  mobileNo: FieldState;
  email: FieldState;
  fullName: FieldState;
  password: FieldState;
  confirmPassword: FieldState;
};

export type FormOtp = {
  username: string;
  provider: number;
  code: string;
};

export type InsertResult = {
  success: boolean;
  message?: string;
};

export type UseRegisterStepperArgs = {
  navigation: any;
  registerType: number;
};

export type UseRegisterStepperReturn = {
  activeStep: number;
  formOTP: FormOtp;
  userInfo: any;
  registerValue: any;
  failMessage?: string;
  goBack: () => void;
  goToLogin: () => void;
  handleRegisterStepSubmit: (formValue: any) => Promise<void>;
  handleSendCodeStepSubmit: (provider: number) => Promise<void>;
  handleVerifyStepSubmit: (code: string) => Promise<void>;
  handlePasswordSubmit: (password: string) => Promise<void>;
  retryPassword: () => void;
  resendCode: () => Promise<boolean>;
};
