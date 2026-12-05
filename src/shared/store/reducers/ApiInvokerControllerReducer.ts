import {createSlice} from '@reduxjs/toolkit';
import {INIT_API_METHODS} from '@/shared/store/actions/ApiInvokerControllerActions';

export type ApiInvokerControllerState = {
  value: any;
};

export type ApiInvokerDataType = {
  [dataSource: string]: ApiInvokerControllerState;
};

export type ApiInvokerControllerReducerType = {
  CachedApiResults: ApiInvokerDataType;
  ForceFetchList: any[];
};

const initialState: ApiInvokerControllerReducerType = {
  CachedApiResults:{},
  ForceFetchList:[1,2,3]
};

export const ApiInvokerControllerReducer = createSlice({
  name: 'ApiInvokerController',
  initialState,
  reducers: {},
  extraReducers: builder => {
    // 🟢 INIT_FIELDS_STATE
    builder.addCase(INIT_API_METHODS, (state, action: any) => {
      const {dataSource, value} = action.payload;
      state.CachedApiResults[dataSource] = {
        value: value,
      };
    });
  },
}).reducer;
