import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Linking, Platform } from 'react-native';
import { handleDeepLink } from '@/shared/lib/deepLinks';
import { NavigationContainer } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { SystemReducerStatesType } from '@/app/store/reducers';
import {
  GET_USER_INFORMATION,
  SET_TOKENS,
  setLang,
  SetUserTokens,
  UseAuthNavigator as setUseAuthNavigator,
} from '@/shared/store/actions/AuthActions';
import { OnboardingScreen } from '@/features/onboarding';
import { Routes } from '@/app/navigation/Routes';
import { getSettingsCategoriesIdsFor, CategoriesIdEnum } from '@/shared/store/actions/SettingsActions';
import {
  GetAndroidVersionSync,
  CreateUserFromAPI,
} from '@/shared/api/apiInvokerController';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ShackHandsAsync } from '@/shared/lib/crypto';
import {
  BaseUrl,
  SiteId,
  enableCipherSecurity,
  App_IOS_version,
  App_Android_version,
} from '@/shared/config/env';
import { getUserLanguage } from '@/shared/i18n/userLanguage';
import { notificationListener } from '@/shared/lib/notifications';
import { UpdateVersionStackNavigator } from '@/app/navigation/AppNavigators/UpdateVersionNavigator';
import { setNavigationRef } from '@/shared/navigation/navigationRef';
import { FetchAsyncStorage } from '@/shared/store/actions/LocalStorageActions';
import { setAndroidVersion } from '@/shared/store/actions/AndroidVersionActions';
import axios from 'axios';
import AuthNavigator from '@/app/navigation/AuthNavigator/AuthNavigator';
import { MainNavigator } from '@/app/navigation/AppNavigators/MainNavigator';
import {
  CustomerUserToken,
  GuestUserTokens,
  SecurityKeys,
  SelectedLanguage,
} from '@/shared/lib/storageKeys';
import {
  GetDeviceInfo,
  isEmulator,
} from '@/shared/store/actions/DeviceInfoActions';
import JailMonkey from 'jail-monkey';
import { SecurityRestrictionNavigator } from '@/app/navigation/AppNavigators/SecurityRestrictionNavigator';
import SplashScreen from '@/app/screens/SplashScreen/SplashScreen';
import {
  GuestStackNavigator,
  LoaderStackNavigator,
} from '@/app/navigation/AppNavigators/StackNavigator';
import { SetUserOptionsLocally } from '@/shared/store/actions/UserAccountActions';
import { devLog } from '@/shared/utils/logger';

let { jwtDecode } = require('jwt-decode');

const AppRouter = () => {
  const navigationRef = useRef(null);
  const dispatch = useDispatch();

  const UseAuthNavigator = useSelector(
    (state: SystemReducerStatesType) => state.Auth.useAuthNavigator,
  );

  const isGuestUser = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo?.isGuestUser,
  );

  const isLanguageSwitching = useSelector(
    (state: SystemReducerStatesType) => state.Language.isLanguageSwitching,
  );

  // const isGuestUser = false;

  const isLatestVersion = useSelector(
    (state: SystemReducerStatesType) => state.AndroidVersion.isLatestVersion,
  );
  const isTranslationLoading = useSelector(
    (state: SystemReducerStatesType) => state.Translation.isTranslationLoading,
  );
  const HomeCategoriesIds = useSelector(
    (state: SystemReducerStatesType) => state.Settings.homeCategoriesIds,
  );
  const ShopCategoriesIds = useSelector(
    (state: SystemReducerStatesType) => state.Settings.shopCategoriesIds,
  );
  const HomeBannerImages = useSelector(
    (state: SystemReducerStatesType) => state.Media.homeBannerImages,
  );

  const [showSplashScreen, setShowSplashScreen] = useState(true);
  // Keep the animated splash up long enough for its intro to play.
  const splashStartedAt = useRef(Date.now());
  const SPLASH_MIN_MS = 3000;
  const [isJailBroken, setIsJailBroken] = useState(false);
  const [emulator, setEmulator] = useState(false);
  const [securityChecked, setSecurityChecked] = useState(false);
  const [isNavigationReady, setIsNavigationReady] = useState(false);
  const [pendingInitialUrl, setPendingInitialUrl] = useState<string | null>(
    null,
  );
  // const [isDebugged, setIsDebugged] = useState(false);

  // Onboarding shows on a launch with no stored token (neither guest nor
  // user). null = not checked yet (splash stays up until we know).
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const [authInitialRoute, setAuthInitialRoute] = useState<
    typeof Routes.Login | typeof Routes.Register
  >(Routes.Login);

  const finishOnboarding = (authRoute?: typeof authInitialRoute) => {
    if (authRoute) {
      setAuthInitialRoute(authRoute);
      dispatch(setUseAuthNavigator(true));
    }
    setShowOnboarding(false);
  };

  useEffect(() => {
    const checkSecurityRestrictions = async () => {
      try {
        setIsJailBroken(Boolean(JailMonkey.isJailBroken()));
        setEmulator(Boolean(await dispatch(isEmulator())));
        // setIsDebugged(Boolean(await JailMonkey.isDebuggedMode()));
      } catch (error) {
        devLog('Error checking security restrictions:', error);
      } finally {
        setSecurityChecked(true);
      }
    };

    checkSecurityRestrictions();
  }, []);

  useLayoutEffect(() => {
    initializeApp();
    return () => {
      setNavigationRef(null);
    };
  }, []);

  const initializeApp = async () => {
    if (!isLatestVersion) {
      // To prevent calling API's again .
      setShowOnboarding(false);
      setShowSplashScreen(false);
      return;
    }

    try {
      // Checked before handleGuestUserTokens, which stores guest tokens.
      const [guestTokens, customerTokens] = await Promise.all([
        AsyncStorage.getItem(GuestUserTokens),
        AsyncStorage.getItem(CustomerUserToken),
      ]);
      setShowOnboarding(!guestTokens && !customerTokens);
    } catch (error) {
      devLog('Error checking stored tokens:', error);
      setShowOnboarding(false);
    }

    try {
      const securityKeys = await AsyncStorage.getItem(SecurityKeys);

      if (securityKeys) {
        await dispatch(FetchAsyncStorage());
        await loadInitialData();
      } else {
        if (enableCipherSecurity) {
          await ShackHandsAsync(BaseUrl, SiteId, axios, 45);
        }
        await handleGuestUserTokens();
        dispatch(FetchAsyncStorage());
      }
      await loadInitialData();
    } catch (error) {
      devLog('Error during initialization:', error);
    } finally {
      const elapsed = Date.now() - splashStartedAt.current;
      setTimeout(() => setShowSplashScreen(false), Math.max(0, SPLASH_MIN_MS - elapsed));
    }
  };

  const handleGuestUserTokens = async () => {
    try {
      const guestTokens = await AsyncStorage.getItem(GuestUserTokens);
      let userToken = guestTokens
        ? JSON.parse(guestTokens)
        : await CreateUserFromAPI();
      if (!guestTokens) {
        await AsyncStorage.setItem(GuestUserTokens, JSON.stringify(userToken));
      }

      const { token } = userToken;
      const decodedToken = jwtDecode(token);
      dispatch({ type: GET_USER_INFORMATION, payload: decodedToken });
      dispatch({ type: SET_TOKENS, payload: userToken });
    } catch (error) {
      devLog('Error handling guest user tokens:', error);
    }
  };

  const loadInitialData = async () => {
    try {
      const userLanguage = await AsyncStorage.getItem(SelectedLanguage);
      await dispatch(SetUserTokens());
      await dispatch(SetUserOptionsLocally());
      const androidVersion = await GetAndroidVersionSync();
      const currentVersion =
        Platform.OS === 'ios' ? App_IOS_version : App_Android_version;

      if (parseInt(androidVersion?.value, 10) > parseInt(currentVersion, 10)) {
        dispatch(setAndroidVersion());
      }
      // Dispatch required initialization actions
      // dispatch(showHomePopUpLocalOrInternational(false));
      // dispatch(SetUserTokens()); // Moved To Top ... <<REMOVE_FROM_HERE>>
      dispatch(setLang());
      dispatch(GetDeviceInfo());
      await getUserLanguage();
      // dispatch(getSettingsCategoriesIdsFor(CategoriesIdEnum.home));
      dispatch(getSettingsCategoriesIdsFor(CategoriesIdEnum.homeBanner));
      // dispatch(getSettingsBranches());
      // dispatch(GetHomeBanner());
      // dispatch(GetHomecategory());
    } catch (error) {
      devLog('Error loading initial data:', error);
    }
  };

  const onNavigationReady = () => {
    setNavigationRef(navigationRef.current);
    setIsNavigationReady(true);
    notificationListener();
  };

  const securityIssues = [
    ...(isJailBroken ? ['Rooted or jailbroken device detected'] : []),
    ...(emulator ? ['Emulator detected'] : []),
    // ...(isDebugged ? ['Debug mode detected'] : []),
  ];

  const isAppNavigatorMounted =
    isNavigationReady &&
    !(showSplashScreen || isTranslationLoading || !securityChecked) &&
    showOnboarding === false &&
    securityIssues.length === 0 &&
    isLatestVersion &&
    !UseAuthNavigator &&
    !isLanguageSwitching;

  // Cold start link is handled only once the Main/Guest navigator is mounted,
  // otherwise navigate() is a no-op (ref not set / route not registered yet).
  useEffect(() => {
    if (pendingInitialUrl && isAppNavigatorMounted) {
      handleDeepLink({ url: pendingInitialUrl });
      setPendingInitialUrl(null);
    }
  }, [pendingInitialUrl, isAppNavigatorMounted]);

  useEffect(() => {
    // Cold start: app opened by a link.
    Linking.getInitialURL()
      .then(url => url && setPendingInitialUrl(url))
      .catch(error => devLog('Error reading initial URL:', error));
    // Warm start: app already running.
    const subscription = Linking.addEventListener('url', handleDeepLink);
    return () => subscription.remove();
  }, []);

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        onNavigationReady();
      }}
    >
      {showSplashScreen || isTranslationLoading || !securityChecked ? (
        <SplashScreen />
      ) : securityIssues.length > 0 ? (
        <SecurityRestrictionNavigator securityIssues={securityIssues} />
      ) : !isLatestVersion ? (
        <UpdateVersionStackNavigator />
      ) : showOnboarding === null? (
        <SplashScreen />
      ) : showOnboarding && !isLanguageSwitching ? (
        <OnboardingScreen
          onCreateAccount={() => finishOnboarding(Routes.Register)}
          onLogin={() => finishOnboarding(Routes.Login)}
          onBrowseAsGuest={() => finishOnboarding()}
        />
      ) : UseAuthNavigator ? (
        // AUTH...
        <AuthNavigator initialRouteName={authInitialRoute} />
      ) : isLanguageSwitching ? (
        <LoaderStackNavigator />
      ) : //
      isGuestUser ? (
        <GuestStackNavigator />
      ) : (
        <MainNavigator />
      )}
    </NavigationContainer>
  );
};

export default AppRouter;
