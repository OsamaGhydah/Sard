import { AnyAction, createSlice } from '@reduxjs/toolkit';
import {SET_NAVIGATION_READY} from '@/shared/store/actions/NavigationActions';

export type NavigationReducerType = {
  isNavigationReady: boolean;
};
const initState: NavigationReducerType = {
  isNavigationReady: false,
};

export const NavigationReducer = createSlice({
  name: 'NavigationSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(SET_NAVIGATION_READY, (state, action: AnyAction) => {
      state.isNavigationReady = action.payload;
    });
  },
}).reducer;
