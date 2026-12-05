import { AnyAction, createSlice } from '@reduxjs/toolkit';
import {
  GET_NOTIFICATIONS,
  GET_NOTIFICATIONS_COUNTS,
  RECIVE_NOTIFICATION,
  REMOVE_NOTIFICATIONS,
  START_LOADING,
  STOP_LOADING,
} from '@/shared/store/actions/NotificationActions';

export type NotificationReducerType = {
  isloading: boolean;
  notification: any[];
  notificationCount: number;
  reciveNotification: boolean;
};
const initState: NotificationReducerType = {
  isloading: false,
  notification: [],
  notificationCount: 0,
  reciveNotification: false,
};

export const NotificationReducer = createSlice({
  name: 'NotificationSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(GET_NOTIFICATIONS, (state, action: AnyAction) => {
      state.notification = [...state.notification, ...action.payload];
    }),
      builder.addCase(START_LOADING, (state, action: AnyAction) => {
        state.isloading = true;
      }),
      builder.addCase(STOP_LOADING, (state, action: AnyAction) => {
        state.isloading = false;
      }),
      builder.addCase(GET_NOTIFICATIONS_COUNTS, (state, action: AnyAction) => {
        // // console.log(action, 'Ac...');

        state.notificationCount = action.payload;
      }),
      builder.addCase(REMOVE_NOTIFICATIONS, (stata, action: AnyAction) => {
        stata.notification = [];
      });
    builder.addCase(RECIVE_NOTIFICATION, (state, action: AnyAction) => {
      state.reciveNotification = !state.reciveNotification;
    });
  },
}).reducer;
