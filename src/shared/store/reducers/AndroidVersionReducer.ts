import { createSlice } from '@reduxjs/toolkit';

import {SET_IS_LATEST_VERSION} from '@/shared/store/actions/AndroidVersionActions';

export type AndroidVersionStateType = {
  isLatestVersion: boolean;
};

const initState: AndroidVersionStateType = {
  isLatestVersion: true,
};

export const AndroidVersionReducer = createSlice({
  name: 'AndroidVersionSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(SET_IS_LATEST_VERSION, state => {
      state.isLatestVersion = false;
    });
  },
}).reducer;
