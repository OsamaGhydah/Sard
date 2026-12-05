import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  ForgotPasswordForm,
  ForgotPasswordStepsEnum,
  UseForgotPasswordStepperReturn,
} from '@/features/auth/components/ForgotPasswordStepperV2/ForgotPasswordStepperV2.types';
import {
  GetUserInfo,
  resetPassword,
  sendCode,
  verifyCode,
} from '@/shared/api/account.api';
import { isValidPassword } from '@/features/auth/api/passwordPolicy.api';
import { openSnackBar } from '@/shared/utils/helpers';
import { OtpPurpose } from '@/shared/constants/OtpPurposeEnum';
import { Routes } from '@/shared/navigation/routes';
import { devLog } from '@/shared/utils/logger';
import {
  setSendingOff,
  setSendingOn,
  setVerifyingOff,
  setVerifyingOn,
} from '@/shared/store/actions/AuthActions';

export const useForgotPasswordStepper = (
  navigation: any,
): UseForgotPasswordStepperReturn => {
  const dispatch = useDispatch();

  const [activeStep, setActiveStep] = useState(ForgotPasswordStepsEnum.IDENTIFY);
  const [form, setForm] = useState<ForgotPasswordForm>({
    username: '',
    provider: 0,
    code: '',
  });
  const [userInfo, setUserInfo] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);

  const goToLogin = useCallback(() => {
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.replace(Routes.Login);
  }, [navigation]);

  const goBack = useCallback(() => {
    switch (activeStep) {
      case ForgotPasswordStepsEnum.IDENTIFY:
      case ForgotPasswordStepsEnum.SUCCESS:
        goToLogin();
        break;
      case ForgotPasswordStepsEnum.NEW_PASSWORD:
        // The code is already used: going back means verifying again.
        setActiveStep(ForgotPasswordStepsEnum.SEND_CODE);
        break;
      default:
        setActiveStep(prev => prev - 1);
    }
  }, [activeStep, goToLogin]);

  // 1: look the user up to get their (masked) phone / email.
  const handleIdentifySubmit = async (username: string) => {
    try {
      setIsLoading(true);
      const res: any = await GetUserInfo({ username });
      if (!res || typeof res === 'string') {
        openSnackBar('Invalid User', false, true);
        return;
      }
      setUserInfo({ ...res, username });
      setForm(prev => ({ ...prev, username }));
      setActiveStep(ForgotPasswordStepsEnum.SEND_CODE);
    } catch (err) {
      devLog(err, 'Err in forgot identify');
      openSnackBar('Invalid User', false, true);
    } finally {
      setIsLoading(false);
    }
  };

  const sendResetCode = async (provider: number) => {
    try {
      dispatch(setSendingOn());
      await sendCode(
        provider,
        userInfo,
        form.username,
        OtpPurpose.PasswordReset,
        true,
      );
      setForm(prev => ({ ...prev, provider }));
      return true;
    } catch (err) {
      devLog(err, 'Err in forgot send code');
      openSnackBar('Something went wrong while sending the code', false, true);
      return false;
    } finally {
      dispatch(setSendingOff());
    }
  };

  // 2: choose phone / email and send the code.
  const handleSendCodeSubmit = async (provider: number) => {
    if (await sendResetCode(provider)) {
      setActiveStep(ForgotPasswordStepsEnum.VERIFY_CODE);
    }
  };

  const resendCode = () => sendResetCode(form.provider);

  // 3: verify the code.
  const handleVerifySubmit = async (code: string) => {
    try {
      dispatch(setVerifyingOn());
      await verifyCode({
        Provider: form.provider,
        Code: code,
        Username: form.username,
        Purpose: OtpPurpose.PasswordReset,
      });
      setForm(prev => ({ ...prev, code }));
      setActiveStep(ForgotPasswordStepsEnum.NEW_PASSWORD);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        'Invalid or expired code. Please try again.';
      openSnackBar(message, false, true);
    } finally {
      dispatch(setVerifyingOff());
    }
  };

  // 4: check against the server policy (also rejects old passwords), then reset.
  const handleNewPasswordSubmit = async (
    password: string,
    confirmPassword: string,
  ) => {
    try {
      setIsLoading(true);
      const valid: any = await isValidPassword({
        password,
        username: form.username,
      });
      if (!valid?.IsValid) {
        openSnackBar('Invalid or repeated password', false, true);
        return;
      }
      await resetPassword({
        Code: form.code,
        Username: form.username,
        IsResetPassword: true,
        Purpose: OtpPurpose.PasswordReset,
        Password: password,
        ConfirmPassword: confirmPassword,
      });
      setActiveStep(ForgotPasswordStepsEnum.SUCCESS);
    } catch (err) {
      devLog(err, 'Err in reset password');
      openSnackBar('Something went wrong while resetting the password', false, true);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    activeStep,
    form,
    userInfo,
    isLoading,
    goBack,
    goToLogin,
    handleIdentifySubmit,
    handleSendCodeSubmit,
    handleVerifySubmit,
    handleNewPasswordSubmit,
    resendCode,
  };
};
