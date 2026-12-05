import { AnyAction, createSlice } from '@reduxjs/toolkit';
import { GET_HOME_BANNER, GET_HOME_CATEGORY, TOGGLE_LOADING } from '@/shared/store/actions/MediaManagerActions';

export type MediaManagerStateType =
{
     homeBannerImages:any[],
     isloading:boolean,
     homecategory:any[],
}

const initState :MediaManagerStateType =
{
     homeBannerImages: [],
     isloading: false,
     homecategory:[],
};

export const MediaReducer = createSlice({
     name:"mediaManagerSlice",
     initialState: initState,
     reducers: {},
     extraReducers:(builder) =>{
          builder
          .addCase(GET_HOME_BANNER, (state,action:AnyAction) => {

            state.homeBannerImages = action.payload;
          })
          .addCase(TOGGLE_LOADING, (state,action:AnyAction) => {

               state.isloading = action.payload;
          })
          .addCase(GET_HOME_CATEGORY, (state,action:AnyAction) => {

               state.homecategory = action.payload;
          })
     }
   }).reducer;

