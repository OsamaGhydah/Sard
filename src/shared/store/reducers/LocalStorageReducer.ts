import { AnyAction, createSlice } from '@reduxjs/toolkit';
import {
  FETCH_ASYNC_STORAGE,
  START_LOADING,
  STOP_LOADING,
  UPDATE_KEY_DATA,
} from '@/shared/store/actions/LocalStorageActions';
import {SecurityKeys, SelectedLanguage,LastLoginUsername} from '@/shared/lib/storageKeys';
import {Nullable, NullableString} from '@/shared/types/common';

export type LocalStorageReducerType = {
  SecurityKeys: Nullable<SecurityKeysType>;
  SelectedLanguage: NullableString;
  isloading: boolean;
  currentUserForFingerPrint: NullableString;
  LastLoginUsername: NullableString;
};

export type SecurityKeysType = {
  PointerId: string;
  AuthId: string;
  AES_Key: string;
  ClientPublicKey: string;
  ClientPrivateKey: string;
  ServerPublicKey: string;
};

const initState: LocalStorageReducerType = {
  SecurityKeys: null,
  SelectedLanguage: null,
  isloading: false,
  currentUserForFingerPrint: null,
  LastLoginUsername:null
};

export const LocalStorageReducer = createSlice({
  name: 'LocalStorageSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(FETCH_ASYNC_STORAGE, (state, action: AnyAction) => {
        state.SecurityKeys = action.payload[SecurityKeys]
          ? JSON.parse(action.payload[SecurityKeys])
          : null;
        state.SelectedLanguage = action.payload[SelectedLanguage];
        state.LastLoginUsername = action.payload[LastLoginUsername];
        state.isloading = false;
      })
      .addCase(UPDATE_KEY_DATA, (state, action: AnyAction) => {
        let key = action.payload.key as 'SecurityKeys' | 'SelectedLanguage'|'LastLoginUsername';
        state[key] = action.payload.data;
      })
      .addCase(START_LOADING, (state, action: AnyAction) => {
        state.isloading = true;
      })
      .addCase(STOP_LOADING, (state, action: AnyAction) => {
        state.isloading = false;
      });
  },
}).reducer;
