import { createSlice } from '@reduxjs/toolkit';
import { SET_COLORS } from '@/shared/store/actions/ColorsActions';
import { brandColors } from '@/shared/theme/brandTokens';

// State Type
export type ColorsReducerStateType = {
  Colors: any;
};

// Initial State
const initState: ColorsReducerStateType = {
  Colors: {
  ...brandColors,

  primary: brandColors.navy, // Navy: titles, primary buttons, header
  secondary: brandColors.brandBlue, // Blue: links, checkbox, active icons
  textMuted: brandColors.textSecondary, // Slate grey: subtitles, labels, placeholders
  ternary: '#F5F5F5', // Neutral grey for text descriptions
  lightTernary: '#F3F3F3', // Light blue background for banners or card surfaces

  lightPrimary: '#4894FE', // Brighter blue for hover or active states
  lightSecondary: '#495AFF', // Muted light blue for subtle backgrounds

  darkTernary: '#D0D0D0', // Dark grey for muted text or icons
  softTernary: '#9747FF26',
  darkTernaryKh: '#8ea0a6ff', // Dark grey for muted text or icons
  darkSecondary: '#131F58B2', // Dark grey for muted text or icons

  white: '#FFFFFF', // White for backgrounds and text contrast

  black: '#4C4C4C',
  darkPrimary: '#176291',
  red: '#FF0000',
  darkRed: '#F68DA7',
  green: '#4CC77B',
  darkGreen: '#B4D7D5',
  yallow: '#FFA800',
  darkYallow: '#F8F5F0',
  orange: '#F47B02',
  darker: '#222',
  lighter: '#FFFFFF',
  danger: '#e91e63',

  gray: '#ccc',

  transparent: 'transparent',
},
};

// Reducer
export const ColorsReducer = createSlice({
  name: 'ColorsReducerSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(SET_COLORS, (state, action: any) => {
      state.Colors = action && action.payload;
    });
  },
}).reducer;
