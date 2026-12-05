import { AnyAction, createSlice } from '@reduxjs/toolkit';
import { GET_CLAIIMS, REMOVE_CLAIMS } from '@/features/claims/store/ClaimsActions';

export type ClaimsReducerType = {
  isLoading: boolean;
  claimsList: [];
};
const initState: ClaimsReducerType = {
  isLoading: false,
  claimsList: [],
};

export const ClaimsReducer = createSlice({
  name: 'ClaimsSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(GET_CLAIIMS, (state, action: AnyAction) => {
      state.claimsList = action.payload;
    });
    builder.addCase(REMOVE_CLAIMS, (state, action: AnyAction) => {
      state.claimsList = [];
    });
  },
}).reducer;
