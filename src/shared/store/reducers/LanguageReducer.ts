import { createSlice } from '@reduxjs/toolkit';
import { NullableString } from '@/shared/types/common';
import {
  END_LANGUAGE_SWITCH,
  SET_CULTURE_ID,
  SET_IS_RTL,
  SET_SELECTED_LANGUAGE,
  START_LANGUAGE_SWITCH,
  START_LOADING,
  STOP_LOADING,
} from '@/shared/store/actions/LanguageActions';
import { arCultureId } from '@/shared/config/env';

// State Type
export type LanguageReducerStateType = {
  SelectedLanguage: NullableString;
  isloading: boolean;
  isRTL: boolean;
  cultureId: number;
  isLanguageSwitching: boolean; //  for language transition loader
};

// Initial State
const initState: LanguageReducerStateType = {
  SelectedLanguage: null,
  isloading: false,
  isRTL: false,
  cultureId: arCultureId,
  isLanguageSwitching: false,
};

// Reducer
export const LanguageReducer = createSlice({
  name: 'LanguageReducerSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(START_LOADING, state => {
        state.isloading = true;
      })
      .addCase(STOP_LOADING, state => {
        state.isloading = false;
      })
      .addCase(SET_SELECTED_LANGUAGE, (state, action: any) => {
        state.SelectedLanguage = action && action.payload;
      })
      .addCase(SET_IS_RTL, (state, action: any) => {
        state.isRTL = action && action.payload;
      })
      .addCase(SET_CULTURE_ID, (state, action: any) => {
        state.cultureId = action && action.payload;
      })
      .addCase(START_LANGUAGE_SWITCH, state => {
        state.isLanguageSwitching = true;
      })
      .addCase(END_LANGUAGE_SWITCH, state => {
        state.isLanguageSwitching = false;
      });
  },
}).reducer;
