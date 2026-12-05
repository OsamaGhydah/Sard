import { AnyAction, createSlice } from '@reduxjs/toolkit';
import {
  START_LOADING,
  SET_TOKENS,
  GET_USER_INFORMATION,
  SEND_CODE,
  RESET_SEND_CODE,
  USE_AUTH_NAVIGATOR,
  SET_LANG,
  SET_DRAWER_ACTIVE_SCREEN,
  END_LOADING,
  IS_SENDING_ON,
  IS_SENDING_OFF,
  IS_VERIFYING_ON,
  IS_VERIFYING_OFF,
  iS_REGISTERING_ON,
  iS_REGISTERING_OFF,
} from '@/shared/store/actions/AuthActions';
import { Nullable } from '@/shared/types/common';
import { devLog } from '@/shared/utils/logger';

export type UserInfoType = {
  username: string;
  userId: number;
  email: string;
  cultureId: number;
  currencyCultureId: string;
  defaultShippingAddressId: number;
  userType: string;
  exp: any;
  roles: string[];
  dateofbirth: any;
  mobilephone: string;
  fullName: string;
  isGuestUser: boolean;
};

export type SendCodeStatusType = 'Success' | 'NotStarted' | 'Error';
export type AuthStateType = {
  UserTokens: Nullable<{
    token: string;
    refreshToken: string;
    expiryDate: string;
  }>;
  UserInfo: Nullable<UserInfoType>;
  SendCodeResponse: { status: SendCodeStatusType; error: string };
  isloading: boolean;
  useAuthNavigator: boolean;
  lang: any;
  DrawerActiveScreen: string;
  isSendingOTP: boolean;
  isVerifying: boolean;
  isRegistering: boolean;
};

const initState: AuthStateType = {
  UserTokens: null,
  isloading: true,
  SendCodeResponse: { error: '', status: 'NotStarted' },
  UserInfo: null,
  useAuthNavigator: false,
  lang: '',
  DrawerActiveScreen: '',
  isSendingOTP: false,
  isVerifying: false,
  isRegistering: false,
};

export const AuthReducer = createSlice({
  name: 'authSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    (((builder.addCase(START_LOADING, state => {
      state.isloading = true;
    }),
    builder.addCase(SET_LANG, (state, action: AnyAction) => {
      state.lang = action.payload;
    }),
    builder.addCase(SET_DRAWER_ACTIVE_SCREEN, (state, action: AnyAction) => {
      state.DrawerActiveScreen = action.payload;
    }),
    builder.addCase(END_LOADING, state => {
      state.isloading = false;
    }),
    builder.addCase(SET_TOKENS, (state, action: AnyAction) => {
      state.UserTokens = action.payload;
    }),
    builder.addCase(RESET_SEND_CODE, state => {
      state.SendCodeResponse = { error: '', status: 'NotStarted' };
    }),
    builder.addCase(SEND_CODE, (state, action: AnyAction) => {
      state.SendCodeResponse = {
        error: action.payload.error,
        status: action.payload.status,
      };
    }),
    builder.addCase(USE_AUTH_NAVIGATOR, (state, action: AnyAction) => {
      state.useAuthNavigator = action.payload;
    }),
    builder.addCase(GET_USER_INFORMATION, (state, action: AnyAction) => {
      let decodedToken = action.payload;
      devLog(decodedToken, 'Decoded Token ! ?');
      state.UserInfo = {
        cultureId: decodedToken['CultureId'],
        currencyCultureId: decodedToken['CurrencyCultureId'],
        defaultShippingAddressId: decodedToken['DefaultShippingAddressId'],
        userType: decodedToken['UserType'],
        username: decodedToken['Username'],
        exp: decodedToken['exp'],
        roles: decodedToken[
          'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
        ]
          ? decodedToken[
              'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
            ].split(',')
          : null,
        dateofbirth: decodedToken[
          'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/dateofbirth'
        ]
          ? decodedToken[
              'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/dateofbirth'
            ]
          : null,
        email: decodedToken[
          'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'
        ]
          ? decodedToken[
              'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'
            ]
          : null,
        mobilephone: decodedToken[
          'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/mobilephone'
        ]
          ? decodedToken[
              'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/mobilephone'
            ]
          : null,
        fullName: decodedToken[
          'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'
        ]
          ? decodedToken[
              'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'
            ]
          : null,
        userId:
          decodedToken[
            'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
          ],
        isGuestUser: decodedToken[
          'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
        ]
          .split(',')
          .includes('Guest'),
      };
    })),
    builder.addCase(IS_SENDING_ON, (state, action) => {
      state.isSendingOTP = true;
    }),
    builder.addCase(IS_SENDING_OFF, (state, action) => {
      state.isSendingOTP = false;
    })),
      builder.addCase(IS_VERIFYING_ON, (state, action) => {
        state.isVerifying = true;
      }),
      builder.addCase(IS_VERIFYING_OFF, (state, action) => {
        state.isVerifying = false;
      })),
        builder.addCase(iS_REGISTERING_ON, (state, action) => {
        state.isRegistering = true;
      }),
      builder.addCase(iS_REGISTERING_OFF, (state, action) => {
        state.isRegistering = false;
      })
  },
}).reducer;
