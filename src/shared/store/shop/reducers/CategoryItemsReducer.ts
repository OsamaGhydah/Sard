import { AnyAction, createSlice } from '@reduxjs/toolkit';
import {
  GET_CATEGORY_ITEMS,
  GET_CATEGORY_ITEMS_FETCMORE,
  REMOVE_CATEGORY_ITEMS,
  SHOW_SKELETON_LOADER,
  TOGGLE_LOADING,
} from '@/shared/store/shop/actions/CategoryItemsActions';

export type CategoryItemsReducerType = {
  CategoryItems: any[];
  isloading: boolean;
  showSkeletonLoader: boolean;
};

const initState: CategoryItemsReducerType = {
  CategoryItems: [],
  isloading: false,
  showSkeletonLoader: true,
};

export const CategoryItemsReducer = createSlice({
  name: 'CategoryItemsSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(GET_CATEGORY_ITEMS, (state, action: AnyAction) => {
        if (action.payload.fetchMore) {
          state.CategoryItems = [...state.CategoryItems, ...action.payload.data];
        } else {
          state.CategoryItems = action.payload.data;
        }
        state.isloading = false;
      })
      .addCase(TOGGLE_LOADING, (state, action: AnyAction) => {
        state.isloading = action.payload;
      })
      .addCase(GET_CATEGORY_ITEMS_FETCMORE, (state, action: AnyAction) => {
        state.CategoryItems = [...state.CategoryItems, ...action.payload];
        state.isloading = false;
      })
      .addCase(REMOVE_CATEGORY_ITEMS, (state, action: AnyAction) => {
        state.CategoryItems = [];
      })
      .addCase(SHOW_SKELETON_LOADER, (state, action: AnyAction) => {
        state.showSkeletonLoader = action.payload;
      });
  },
}).reducer;
