import { useCallback, useState } from 'react';
import { Linking, Platform } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { getUserOptionValue, openSnackBar } from '@/shared/utils/helpers';
import { Logout } from '@/shared/store/actions/AuthActions';
import { useBiometricAuth } from '@/shared/hooks/useBiometricAuth';
import useLanguageSwitch, { LANGUAGES } from '@/shared/hooks/useLanguageSwitch';
import { customerSupportNubmber } from '@/shared/config/env';
import { Navigators, Routes } from '@/shared/navigation/routes';
import { RegisterTypeEnum } from '@/features/auth';
import { useHomeData } from '@/features/home';
import { devLog } from '@/shared/utils/logger';

// Everything the profile screen shows and does.
//   Real:   user (Auth.UserInfo), customer id / registration type
//           (UserAccount.userOptions), biometrics, language, logout,
//           change password, delete account, support call.
//   Sample: account summary counts and statement (same source as Home,
//           see '@/testData').
//   Local:  two-step verification and notifications switches (no API yet).
export const useProfile = () => {
  const dispatch = useDispatch();
  const navigation: any = useNavigation();

  const userInfo = useSelector((s: SystemReducerStatesType) => s.Auth.UserInfo);
  const userOptions = useSelector((s: SystemReducerStatesType) => s.UserAccount.userOptions);
  const loading = useSelector(
    (s: SystemReducerStatesType) => s.Auth.isloading || s.UserAccount.isloading,
  );

  const customerId = getUserOptionValue(userOptions, 'CustomerId');
  const isCorporate =
    String(getUserOptionValue(userOptions, 'registrationType')) === String(RegisterTypeEnum.Corporate);

  // ---- Summary (Home data)
  const { contracts, installment, requests } = useHomeData(!userInfo?.isGuestUser);
  const summary = {
    contracts: contracts.filter(c => c.status === 'active').length,
    quotes: requests.filter(r => r.kind === 'quote').length,
    endorsements: requests.filter(r => r.kind === 'endorsement').length,
    claims: requests.filter(r => r.kind === 'claim').length,
    installment,
  };

  // ---- Biometrics (real)
  const biometric = useBiometricAuth(userInfo?.userId);
  useFocusEffect(
    useCallback(() => {
      biometric.refreshBiometricState();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [biometric.refreshBiometricState]),
  );

  // ---- Language (real)
  const { isArabic, changeLanguage } = useLanguageSwitch();

  // ---- Not wired to an API yet
  // TODO: read / save these when the account settings API exists.
  const [twoFactor, setTwoFactor] = useState(true);
  const [notifications, setNotifications] = useState(true);

  const comingSoon = () => openSnackBar('Coming soon', true);

  const callSupport = async () => {
    try {
      await Linking.openURL(
        Platform.OS === 'ios' ? `telprompt:${customerSupportNubmber}` : `tel:${customerSupportNubmber}`,
      );
    } catch (err) {
      devLog(err, 'Call support');
    }
  };

  const go = {
    personalInfo: () => navigation.navigate(Routes.PersonalInformation),
    changePassword: () => navigation.navigate(Routes.ChangePassword),
    deleteAccount: () => navigation.navigate(Routes.DeleteAcount),
    notifications: () => navigation.navigate(Routes.Notification),
    statement: () => navigation.navigate(Navigators.SOAStackNavigator),
    contracts: () => navigation.navigate(Navigators.PoliciesStackNavigator),
    quotes: () => navigation.navigate(Navigators.QuoteRetrivalStackNavigator),
    claims: () => navigation.navigate(Navigators.TrackClaimsStackNavigator),
    contact: () => navigation.navigate(Navigators.FeedbackStackNavigator),
  };

  return {
    user: {
      fullName: userInfo?.fullName ?? '',
      nid: userInfo?.username ?? '',
      phone: userInfo?.mobilephone ?? '',
      verified: !!customerId,
      isCorporate,
    },
    summary,
    loading,
    biometric,
    language: { isArabic, languages: LANGUAGES, changeLanguage },
    twoFactor,
    setTwoFactor,
    notifications,
    setNotifications,
    go,
    callSupport,
    comingSoon,
    logout: () => dispatch(Logout()),
    version: DeviceInfo.getVersion(),
  };
};
