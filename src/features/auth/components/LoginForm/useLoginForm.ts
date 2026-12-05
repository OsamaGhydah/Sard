import { useNavigation } from '@react-navigation/native';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createStyles } from '@/features/auth/components/LoginForm/LoginForm.styles';
import useColors from '@/shared/hooks/useColors';
import { ControlsFields } from '@/shared/forms/FormBuilder/FormBuilder.types';
import { widthPercentage, heightPercentage } from '@/shared/utils/dimensions';
import { openSnackBar } from '@/shared/utils/helpers';
import { Routes } from '@/shared/navigation/routes';
import {
  EndLoading,
  StartLoading,
  UseAuthNavigator,
  setSendingOff,
  setSendingOn,
  setVerifyingOff,
  setVerifyingOn,
} from '@/shared/store/actions/AuthActions';
import { SetUserOptionsLocally } from '@/shared/store/actions/UserAccountActions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { dcmsLogin, continueAfterLogin } from '@/features/auth/components/LoginForm/LoginForm.service';
import { devLog } from '@/shared/utils/logger';
import { GetUserInfo, sendCode } from '@/shared/api/account.api';
import { verifyTwoFactorAuthentication } from '@/shared/api/twoFactorAuthentication.api';
import { OtpPurpose } from '@/shared/constants/OtpPurposeEnum';

// credentials -> method (phone or email) -> code
export type LoginStep = 'credentials' | 'method' | 'code';

// Same keys the SendCode API uses for SelectedProvider.
export enum TwoFactorProvider {
  Phone = 1,
  Email = 2,
}

export type TwoFactorUser = {
  username: string;
  phoneNumber: string;
  email: string;
  encodedEmail?: string;
  encodedPhoneNumber?: string;
};

export function useLoginForm() {
  const navigation: any = useNavigation();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  // Two-factor login: which step is showing, who is logging in,
  // and where the code was sent.
  const [step, setStep] = useState<LoginStep>('credentials');
  const [retrivedDataOTP, setRetrivedDataOTP] = useState<TwoFactorUser>({
    username: '',
    phoneNumber: '',
    email: '',
  });
  const [provider, setProvider] = useState<TwoFactorProvider | null>(null);

  const onBlurUsername = (val: string) => {
    setFormData((prev: any) => ({ ...prev, username: val }));
  };
  const onBlurPassword = (val: string) => {
    setFormData((prev: any) => ({ ...prev, password: val }));
  };

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const isloading: any = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isloading,
  );

  const navigateToRegister = useCallback(
    () => navigation.navigate(Routes.Register),
    [],
  );

  function loginGuest() {
    dispatch(UseAuthNavigator(false));
  }

  const navigateToForgotPassword = useCallback(
    () => navigation.navigate(Routes.ForgotPassword),
    [],
  );

  let formControls: ControlsFields[] = [
    {
      controlName: 'username',
      type: 'text',
      defaultValue: formData.username,
      validationType: 'string',
      validations: [{ type: 'required', params: ['NID / Passport No  is Required'] }],
      placeHolder: 'NID / Passport No',
      label: 'NID / Passport No',
      keyboardType: 'default',
      icon: 'UserCircleIcon',
      iconColor: Colors.secondary,
      iconDisabled: true,
      inputContainer: styles.inputContainer,
      labelStyle: styles.fieldLabel,
    },
    {
      iconColor: Colors.textMuted,
      iconSize: widthPercentage(2) + heightPercentage(1.6),
      controlName: 'password',
      type: 'password',
      defaultValue: formData.password,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Password Required'] }],
      placeHolder: 'Password',
      label: 'Password',
      inputContainer: styles.inputContainer,
      labelStyle: styles.fieldLabel,
    },
  ];

  const loginFormRef = useRef<any>(null);

  const onSubmit = async (values: any, isValid: any) => {
    devLog(values, isValid);
    try {
      if (!isValid) return;

      // Start Loading;
      dispatch(StartLoading());
      const dcmsLoginRes: any = await dcmsLogin(
        values?.username,
        values.password,
      );

      // Two-factor enabled: don't log in yet, ask for a code first.
      if (dcmsLoginRes?.isTwoFactorEnabled) {
        const userInfo: any = await GetUserInfo({ username: values?.username });
        setRetrivedDataOTP({
          username: values?.username,
          phoneNumber: userInfo?.phoneNumber,
          email: userInfo?.email,
          encodedEmail: userInfo?.encodedEmail,
          encodedPhoneNumber: userInfo?.encodedPhoneNumber,
        });
        dispatch(EndLoading());
        setStep('method');
        return;
      }

      await finishLogin(dcmsLoginRes);
    } catch (err: any) {
      devLog(err, 'Err in Submit Function ');
      devLog(err?.response, 'Error Response ..');

      const message = err?.response?.data?.message || 'Somthing went wrong';
      openSnackBar(message, false, true);

      dispatch(EndLoading());
    }
  };

  // Sends (or re-sends) the code to the chosen phone or email.
  const sendTwoFactorCode = async (selected: TwoFactorProvider) => {
    try {
      dispatch(setSendingOn());
      await sendCode(
        selected,
        {
          phoneNumber: retrivedDataOTP.phoneNumber,
          mobileNo: retrivedDataOTP.phoneNumber,
          email: retrivedDataOTP.email,
          userName: retrivedDataOTP.username,
          encodedPhoneNumber: retrivedDataOTP.encodedPhoneNumber,
          encodedEmail: retrivedDataOTP.encodedEmail,
        },
        retrivedDataOTP.username,
        OtpPurpose.Login,
        true,
      );
      setProvider(selected);
      setStep('code');
      return true;
    } catch (err) {
      devLog(err, 'Err Send code');
      openSnackBar('Something went wrong while sending the code', false);
      return false;
    } finally {
      dispatch(setSendingOff());
    }
  };

  const resendTwoFactorCode = () =>
    provider ? sendTwoFactorCode(provider) : Promise.resolve(false);

  // The verify endpoint returns the login payload, so the rest is the
  // same as a normal login.
  const verifyTwoFactorCode = async (code: string) => {
    try {
      dispatch(setVerifyingOn());
      const res: any = await verifyTwoFactorAuthentication({
        Code: code,
        Username: retrivedDataOTP.username,
        Purpose: OtpPurpose.Login,
        Provider: provider ?? '',
      });
      await finishLogin(res);
    } catch (err) {
      devLog(err, 'Err verify 2FA code');
      openSnackBar('Invalid or expired code. Please try again.', false);
    } finally {
      dispatch(setVerifyingOff());
    }
  };

  // code -> method -> credentials
  const goBackStep = () => {
    setStep(prev => (prev === 'code' ? 'method' : 'credentials'));
  };

  // Everything after a successful login: store the user options and
  // the token, then enter the app.
  const finishLogin = async (dcmsLoginRes: any) => {
    dispatch(SetUserOptionsLocally(dcmsLoginRes?.userAdditionData));
    await continueAfterLogin(dcmsLoginRes);
  };

  return {
    styles,
    isloading,
    navigateToRegister,
    loginGuest,
    navigateToForgotPassword,
    formControls,
    loginFormRef,
    onSubmit,
    Colors,
    extraFunctions: {
      onBlur: {
        username: onBlurUsername,
        password: onBlurPassword,
      },
    },
    step,
    goBackStep,
    retrivedDataOTP,
    provider,
    sendTwoFactorCode,
    resendTwoFactorCode,
    verifyTwoFactorCode,
  };
}
