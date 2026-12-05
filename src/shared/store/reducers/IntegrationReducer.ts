import { createSlice } from '@reduxjs/toolkit';
// Action types dispatched by features/events (EventsActions). Kept as literals so
// shared/ does not depend on a feature - must stay in sync with EventsActions.ts.
const START_LOADING = 'Events/setStartLoading';
const STOP_LOADING = 'Events/setStopLoading';
const GET_ALL_EVENTS = 'Events/getAllEvents';
import {
  CLEAR_PROVIDERS,
  GET_PROVIDERS,
  SET_SEARCH_PROVIDER_FORM_VALUE,
  START_GLOBAL_LOADING,
  STOP_GLOBAL_LOADING,
} from '@/shared/store/actions/IntegrationActions';

// State Type
export type IntegrationReducerType = {
  searchProviderFormValue: any;
  providers: any;
  isloading: boolean;
  globalLoader: boolean;
};

// Initial State
const initState: IntegrationReducerType = {
  searchProviderFormValue: null,
  providers: [],
  isloading: false,
  globalLoader: false,
};

// Reducer
export const IntegrationReducer = createSlice({
  name: 'IntegrationReducerSlice',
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
      .addCase(GET_PROVIDERS, (state, action: any) => {
        state.providers = action && action.payload;
      })
      .addCase(CLEAR_PROVIDERS, (state, action: any) => {
        state.providers = null;
      })
      .addCase(SET_SEARCH_PROVIDER_FORM_VALUE, (state, action: any) => {
        state.searchProviderFormValue = action && action.payload;
      })
      .addCase(START_GLOBAL_LOADING, state => {
        state.globalLoader = true;
      })
      .addCase(STOP_GLOBAL_LOADING, state => {
        state.globalLoader = false;
      });
  },
}).reducer;
