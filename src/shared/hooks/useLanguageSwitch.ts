import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {
  endLanguageSwitch,
  setCultureIdStor,
  setIsRTL,
  setSelectedLanguage,
  setStartLoading,
  startLanguageSwitch,
} from '@/shared/store/actions/LanguageActions';
import { SelectedLanguage } from '@/shared/lib/storageKeys';
import { getLocalizationKeys } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import {
  arCultureCode,
  arCultureId,
  enCultureCode,
  enCultureId,
  setCultureId,
} from '@/shared/config/env';

export type LanguageOption = {
  key: number;
  value: string;
  label: string;
};

export const LANGUAGES: LanguageOption[] = [
  { key: arCultureId, value: arCultureCode, label: 'العربية' },
  { key: enCultureId, value: enCultureCode, label: 'English' },
];

// Switches the app language between Arabic and the other supported language.
export const useLanguageSwitch = () => {
  const dispatch = useDispatch();

  const cultureId = useSelector(
    (state: SystemReducerStatesType) => state.Language.cultureId,
  );

  const isArabic = cultureId === arCultureId;
  // The language the toggle switches TO.
  const nextLanguage = isArabic ? LANGUAGES[1] : LANGUAGES[0];

  const changeLanguage = useCallback(
    async (language: LanguageOption) => {
      dispatch(startLanguageSwitch());
      dispatch(setStartLoading());
      dispatch(setIsRTL(language.value === arCultureCode));

      await AsyncStorage.setItem(SelectedLanguage, language.value);
      setCultureId(language.key);
      dispatch(setCultureIdStor(language.key));
      await getLocalizationKeys();

      setTimeout(() => {
        dispatch(endLanguageSwitch());
      }, 300);
      dispatch(setSelectedLanguage(language.value));
    },
    [dispatch],
  );

  const toggleLanguage = useCallback(
    () => changeLanguage(nextLanguage),
    [changeLanguage, nextLanguage],
  );

  return { isArabic, nextLanguage, changeLanguage, toggleLanguage };
};

export default useLanguageSwitch;
