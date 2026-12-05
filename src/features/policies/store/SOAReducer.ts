import { AnyAction, createSlice } from '@reduxjs/toolkit';
import {
  GET_CURRENCIES,
  GET_SOA,
  START_LOADING,
  STOP_LOADING,
} from '@/features/policies/store/SOAActions';
import { ISOA } from '@/features/policies/types/ISOA';

export type SOAReducerType = {
  isLoading: boolean;
  availableCurrencies: any[];
  SOAList: ISOA[];
};
const initState: SOAReducerType = {
  isLoading: false,
  availableCurrencies: [],
  SOAList: [],
};

export const SOAReducer = createSlice({
  name: 'SOASlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(GET_SOA, (state, action: any) => {
      state.SOAList = action.payload;
    });
    builder.addCase(GET_CURRENCIES, (state, action: AnyAction) => {
      state.availableCurrencies = action.payload;
    });
    builder.addCase(START_LOADING, (state, action) => {
      state.isLoading = true;
    });
    builder.addCase(STOP_LOADING, (state, action) => {
      state.isLoading = false;
    });
  },
}).reducer;
