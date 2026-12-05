import { AnyAction, createSlice } from '@reduxjs/toolkit';
import {
  SET_SETTINGS_CATEGORIES_FOR_HOME,
  SET_SETTINGS_CATEGORIES_FOR_SHOP,
  SET_SETTINGS_BRANCHES,
  SET_SETTINGS_BANNER,
} from '@/shared/store/actions/SettingsActions';

export type SettingsReducerType = {
  isloading: boolean;
  homeCategoriesIds: any[];
  shopCategoriesIds: any[];
  branches: any[];
  settingsBanner: any[];
  /**
   * A.T ** True once the banner request has finished, success OR failure.
   * `settingsBanner.length` alone cannot tell "still loading" apart from
   * "loaded, but there are no banners" / "request failed".
   */
  bannerSettled: boolean;
};
const initState: SettingsReducerType = {
  isloading: false,
  homeCategoriesIds: [],
  shopCategoriesIds: [],
  branches: [],
  settingsBanner: [],
  bannerSettled: false,
};

export const SettingsReducer = createSlice({
  name: 'SettingsSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    ((builder.addCase(
      SET_SETTINGS_CATEGORIES_FOR_HOME,
      (state, action: AnyAction) => {
        state.homeCategoriesIds = action.payload;
      },
    ),
    builder.addCase(
      SET_SETTINGS_CATEGORIES_FOR_SHOP,
      (state, action: AnyAction) => {
        state.shopCategoriesIds = action.payload;
      },
    ),
    builder.addCase(SET_SETTINGS_BRANCHES, (state, action: AnyAction) => {
      state.branches = action.payload;
    })),
      builder.addCase(SET_SETTINGS_BANNER, (state, action: AnyAction) => {
        state.settingsBanner = action.payload ?? [];
        state.bannerSettled = true;
      }));
  },
}).reducer;
