import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules, Platform } from 'react-native';
import {SelectedLanguage} from '@/shared/lib/storageKeys';
import {
  arCultureCode,
  arCultureId,
  enCultureCode,
  enCultureId,
  setCultureId,
} from '@/shared/config/env';
import {getLocalizationKeys} from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { setCultureIdStor, setIsRTL, setSelectedLanguage, setStartLoading } from '@/shared/store/actions/LanguageActions';
import { storeDispatch } from '@/shared/store/root';
import { devLog } from '@/shared/utils/logger';

export const getDeviceLanguage = (): string => {
  // console.log('Inside Device Language'); //TraceLog
  devLog(NativeModules, 'NATIVE');

  const appLanguage =
    Platform.OS === 'ios'
      ? NativeModules?.SettingsManager?.settings?.AppleLocale ||
        NativeModules?.SettingsManager?.settings?.AppleLanguages[0]
      : NativeModules?.I18nManager?.localeIdentifier;

  return appLanguage && appLanguage?.search(/-|_/g) !== -1
    ? appLanguage.slice(0, 2)
    : appLanguage || 'en'; // EN AS default if not found .
};

export const getUserLanguage = async () => {
  try {
    let userLanguage = await AsyncStorage.getItem(SelectedLanguage);
          storeDispatch(setStartLoading())

    if (!userLanguage) {
      userLanguage = getDeviceLanguage();
      const isRTL = userLanguage == 'ar';
      storeDispatch(setIsRTL(isRTL));
    } else {
      const isRTL = userLanguage == 'ar';
      storeDispatch(setIsRTL(isRTL));
    }

    if (userLanguage === 'ar') {
      await AsyncStorage.setItem(SelectedLanguage, arCultureCode);
    } else {
      await AsyncStorage.setItem(SelectedLanguage, enCultureCode);
    }

    storeDispatch(setSelectedLanguage(userLanguage));
    setCultureId(userLanguage === 'ar' ? arCultureId : enCultureId)
    storeDispatch(setCultureIdStor(userLanguage === 'ar' ? arCultureId : enCultureId));

    getLocalizationKeys();
  } catch (err) {
    devLog('Error getting user language:', err);
  }
};

