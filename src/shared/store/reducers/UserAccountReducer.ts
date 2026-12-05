import { AnyAction, createSlice } from '@reduxjs/toolkit';
import {
  GET_CURRENCIES_GRID,
  GET_DEFAULT_USER_COUNTRY,
  GET_DEFAULT_USER_CURRENCY,
  GET_ENABLED_COUNTRY,
  GET_LOYALTY_WALLET_HISTORY,
  GET_ORDER_DETAILS,
  GET_ORDER_HISTORY,
  GET_ORDER_HISTORY_LIST,
  GET_USER_ADDRESS,
  GET_USER_CODE,
  GET_USER_CONTACT_INFO,
  GET_USER_WALLET,
  REMOVE_USER_OPTIONS,
  REMOVE_USER_PROPERTIES_ID,
  SET_USER_IMAGE,
  SET_USER_OPTIONS,
  SET_USER_PROPERTIES_ID,
  SHOW_HOME_POPUP,
  START_LOADING,
  STOP_LOADING,
} from '@/shared/store/actions/UserAccountActions';
import { Nullable } from '@/shared/types/common';

export type UserAddressType = {
  addressId: number;
  addressLine1: string;
  addressLine2: string;
  city: string | null;
  contactName: string;
  country: string;
  countryId: string;
  district: string;
  districtId: number;
  email: string;
  id: number;
  phone: string;
  stateOrProvince: string;
  stateOrProvinceId: number;
  zipCode: string;
};

export type OrderHistoryListType = {
  createdOn: string;
  encryptedOrderId: string;
  id: number;
  orderItems: any[];
  orderStatus: string;
  subTotal: number;
  subTotalString: string;
};

export type OrderDetailsType = {
  createdOn: string;
  encryptedOrderId: string;
  id: number;
  orderItems: any[];
  orderStatus: string;
  subTotal: number;
  subTotalString: string;
};

export type UserWallet = {
  pointsAmount: number;
  status: string;
  totalAmount: string;
};

export type OrderHistoryType = {
  createdByFullName: string | null;
  createdOn: string | null;
  newStatus: string | null;
  note: string | null;
  oldStatus: string | null;
};

export type LoyaltyWalletHistoryType = {
  creationDate: string;
  loyalitySource: number;
  operationType: number;
  orderId: number;
  pointsAmount: number;
  totalAmount: number;
  totalValue: string;
};

export type enabledCountryType = {
  code3: string;
  id: string;
  isBillingEnabled: boolean;
  isCityEnabled: boolean;
  isDistrictEnabled: boolean;
  isShippingEnabled: boolean;
  isWebCountryView: boolean;
  isZipCodeEnabled: boolean;
  name: string;
};

export type currenciesGridType = {
  cultreCode: string;
  currencyCulture: string;
  id: number;
  isDefaultRate: false;
  name: string;
  rate: number;
};

export type defaultUserCountryType = {
  id: string;
  name: string;
};

export type UserAccountReducerType = {
  userInfo: {
    phoneNumber: string;
    email: string;
    encodedPhoneNumber: string;
    encodedEmail: string;
  } | null;
  isloading: boolean;
  UserWallet: Nullable<UserWallet>;
  UserCode: any;
  UserAddress: UserAddressType[];
  OrderHistoryList: OrderHistoryListType[];
  OrderDetails: Nullable<OrderDetailsType>;
  OrderHistory: OrderHistoryType[];
  LoyaltyWalletHistory: LoyaltyWalletHistoryType[];
  defaultUserCountry: Nullable<defaultUserCountryType>;
  currenciesGrid: Nullable<currenciesGridType>;
  enabledCountry: Nullable<enabledCountryType>;
  defaultUserCurrency: Nullable<defaultUserCountryType>;
  showHomePopUpLocalOrInternational: boolean;
  userOptions: any[];
  UserImage: any;
  userPropertiesId: any;
};

const initState: UserAccountReducerType = {
  userInfo: null,
  isloading: false,
  UserWallet: null,
  UserCode: null,
  UserAddress: [],
  OrderHistoryList: [],
  OrderDetails: null,
  OrderHistory: [],
  LoyaltyWalletHistory: [],
  defaultUserCountry: null,
  currenciesGrid: null,
  enabledCountry: null,
  defaultUserCurrency: null,
  showHomePopUpLocalOrInternational: false,
  userOptions: [],
  UserImage: null,
  userPropertiesId: null,
};

export const UserAccountReducer = createSlice({
  name: 'UserAccountSlice',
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
      .addCase(GET_USER_CONTACT_INFO, (state, action: AnyAction) => {
        // debugger
        state.userInfo = action.payload;
      })
      .addCase(GET_USER_WALLET, (state, action: AnyAction) => {
        state.UserWallet = action.payload;
      })
      .addCase(GET_USER_CODE, (state, action: AnyAction) => {
        state.UserCode = action.payload;
      })
      .addCase(GET_USER_ADDRESS, (state, action: AnyAction) => {
        state.UserAddress = action.payload;
      })
      .addCase(GET_ORDER_HISTORY_LIST, (state, action: AnyAction) => {
        state.OrderHistoryList = action.payload;
      })
      .addCase(GET_ORDER_DETAILS, (state, action: AnyAction) => {
        state.OrderDetails = action.payload;
      })
      .addCase(GET_ORDER_HISTORY, (state, action: AnyAction) => {
        state.OrderHistory = action.payload;
      })
      .addCase(GET_LOYALTY_WALLET_HISTORY, (state, action: AnyAction) => {
        state.LoyaltyWalletHistory = action.payload;
      })
      .addCase(GET_DEFAULT_USER_COUNTRY, (state, action: AnyAction) => {
        state.defaultUserCountry = action.payload;
      })
      .addCase(GET_CURRENCIES_GRID, (state, action: AnyAction) => {
        state.currenciesGrid = action.payload;
      })
      .addCase(GET_ENABLED_COUNTRY, (state, action: AnyAction) => {
        state.enabledCountry = action.payload;
      })
      .addCase(GET_DEFAULT_USER_CURRENCY, (state, action: AnyAction) => {
        state.defaultUserCurrency = action.payload;
      })
      .addCase(SHOW_HOME_POPUP, (state, action: AnyAction) => {
        state.showHomePopUpLocalOrInternational = action.payload;
      })
      .addCase(SET_USER_OPTIONS, (state, action: AnyAction) => {
        state.userOptions = action.payload;
      })
      .addCase(SET_USER_IMAGE, (state, action: AnyAction) => {
        state.UserImage = action.payload;
      })
      .addCase(SET_USER_PROPERTIES_ID, (state, action: AnyAction) => {
        state.userPropertiesId = action.payload;
      })
      .addCase(REMOVE_USER_PROPERTIES_ID, state => {
        state.userPropertiesId = null;
      })
      .addCase(REMOVE_USER_OPTIONS, state => {
        state.userOptions = [];
      });
  },
}).reducer;
