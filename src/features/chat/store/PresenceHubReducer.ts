import {createSlice, AnyAction} from '@reduxjs/toolkit';
import { devLog } from '@/shared/utils/logger';

// Action type constants for presence hub actions
export const SET_USER_ONLINE = 'presenceHub/setUserOnline';
export const SET_USER_OFFLINE = 'presenceHub/setUserOffline';
export const SET_ONLINE_USERS = 'presenceHub/setOnlineUsers';
export const SET_CURRENT_CONNECTION = 'presenceHub/setCurrentConnection';
export const SET_LATEST_MESSAGES = 'presenceHub/setLatestMessages';
export const SET_NEW_MESSAGE = 'presenceHub/setNewMessage';
export const RESET_PRESENCE_HUB_STATE = 'presenceHub/resetPresenceHubState';
export const SET_UNREAD_COUNT = 'presenceHub/setUnreadCount';

export interface PresenceHubStateType {
  onlineUsers: string[];
  currentConnection: string | null;
  latestMessages: any[];
  newMessage: any;
  unreadMessagesCount: number;
}

const initialState: PresenceHubStateType = {
  onlineUsers: [],
  currentConnection: null,
  latestMessages: [],
  newMessage: null,
  unreadMessagesCount: 0,
};

export const PresenceHubReducer = createSlice({
  name: 'presenceHubSlice',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(SET_USER_ONLINE, (state, action: AnyAction) => {
      const id = action?.payload;
      if (!state.onlineUsers.includes(id)) {
        state.onlineUsers.push(id);
      }
    });
    builder.addCase(SET_USER_OFFLINE, (state, action: AnyAction) => {
      const id = action.payload;
      state.onlineUsers = state.onlineUsers.filter(userId => userId != id);
    });
    builder.addCase(SET_ONLINE_USERS, (state, action: AnyAction) => {
      // Here we expect an array of strings
      state.onlineUsers = action.payload;
    });
    builder.addCase(SET_CURRENT_CONNECTION, (state, action: AnyAction) => {
      state.currentConnection = action.payload;
    });
    builder.addCase(SET_LATEST_MESSAGES, (state, action: AnyAction) => {
      devLog(action.payload, 'Action.Payload <<UPDATED>>');

      state.latestMessages = action.payload;
    });
    builder.addCase(SET_NEW_MESSAGE, (state, action: AnyAction) => {
      state.newMessage = action.payload;
    });
    builder.addCase(RESET_PRESENCE_HUB_STATE, state => {
      state.onlineUsers = [];
      state.currentConnection = null;
      state.latestMessages = [];
      state.newMessage = null;
    });
    builder.addCase(SET_UNREAD_COUNT, (state, action: AnyAction) => {
      state.unreadMessagesCount = action.payload;
    });
  },
}).reducer;

export default PresenceHubReducer;
