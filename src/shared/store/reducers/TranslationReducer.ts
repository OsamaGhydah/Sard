import { AnyAction, createSlice } from '@reduxjs/toolkit';
import {FINISH_LOADING} from '@/shared/store/actions/TranslationActions';

export type TranslationReducerType = {
  isTranslationLoading: boolean;
};

const initState: TranslationReducerType = {
  isTranslationLoading: true,
};

export const TranslationReducer = createSlice({
  name: 'TranslationSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(FINISH_LOADING, (state, action: AnyAction) => {
      state.isTranslationLoading = false;
    });
  },
}).reducer;
