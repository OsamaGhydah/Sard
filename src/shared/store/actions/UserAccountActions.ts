import HttpClient from '@/shared/api/http';
import { openSnackBar } from '@/shared/utils/helpers';
import { RefreshTokenFor } from '@/shared/store/actions/AuthActions';
import { storeState } from '@/shared/store/root';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { USER_OTPIONS_KEY } from '@/shared/lib/storageKeys';
import { devLog } from '@/shared/utils/logger';
export const START_LOADING = 'UserAccount/START_LOADING';
export const STOP_LOADING = 'UserAccount/STOP_LOADING';
export const GET_USER_CONTACT_INFO = 'UserAccount/GET_USER_CONTACT_INFO';
export const GET_USER_WALLET = 'UserAccount/GetUserWallet';
export const GET_USER_CODE = 'UserAccount/GetUserCode';
export const GET_USER_ADDRESS = 'UserAccount/GetUserAddress';
export const GET_ORDER_HISTORY_LIST = 'UserAccount/OrderHistoryList';
export const GET_ORDER_DETAILS = 'UserAccount/GetOrderDetails';
export const GET_ORDER_HISTORY = 'UserAccount/GetOrderHistory';
export const GET_LOYALTY_WALLET_HISTORY = 'UserAccount/GetLoyaltyWalletHistory';
export const GET_DEFAULT_USER_COUNTRY = 'UserAccount/GetDefaultUserCountry';
export const GET_CURRENCIES_GRID = 'UserAccount/GetCurrenciesGrid';
export const GET_ENABLED_COUNTRY = 'UserAccount/GetEnabledCountry';
export const GET_DEFAULT_USER_CURRENCY = 'UserAccount/GetDefaultUserCurrency';
export const SHOW_HOME_POPUP = 'UserAccount/showHomePopUpLocalOrInternational';
export const SET_USER_OPTIONS = 'UserAccount/SET_USER_OPTIONS';
export const SET_USER_IMAGE = 'UserAccount/GetUserImageById';
export const SET_USER_PROPERTIES_ID = 'UserAccount/GetUserPropertiesId';
export const REMOVE_USER_PROPERTIES_ID = 'UserAccount/removeUserPropertiesId';
export const REMOVE_USER_OPTIONS = 'UserAccount/REMOVE_USER_OPTIONS';

enum OrderStatusEnum {
  CashOnDelivery = 21,
  PaymentReceived = 30,
  PaidByCoupon = 31,
  Complete = 70,
}

export const updateUserInfo: any = (payload: any) => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });
      const formData = new FormData();
      formData.append('data', JSON.stringify({ ...payload, UserOptions: [] }));
      let httpClient: HttpClient = new HttpClient();
      // const config = {
      // headers: {
      // 'content-type': 'multipart/form-data'
      // }
      // }
      httpClient
        .Put(
          `Account/EditProfile`,
          formData,
          // JSON.stringify({data:payload})
          // , formData
          { 'Content-Type-New': 'multipart/form-data' },
        )
        ?.then(async (res: any) => {
          dispatch(
            RefreshTokenFor(
              {
                token: storeState().Auth?.UserTokens?.token,
                refreshToken: storeState().Auth?.UserTokens?.refreshToken,
              },
              true,
            ),
          );
          dispatch({ type: STOP_LOADING });
        })
        .catch(error => {
          dispatch({ type: STOP_LOADING });
          openSnackBar('Somthing went wrong', false);

          devLog('eska error', error);
        });
    } catch (error) {
      dispatch({ type: STOP_LOADING });
      devLog('error', error);
    }
  };
};

export const GetUserOptions: any = (payload: any) => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });
      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Get(`Account/GetUserOptions`)
        ?.then(async (res: any) => {
          dispatch({ type: STOP_LOADING });
          devLog(res, 'REs');
          // let options: any = {};
          // res.map((el: any) => {
          //   options[el.propertyName] = el.value;
          // });
          // console.log(options, 'Options ..');

          // // console.log(res, 'Options ..');
          dispatch({ type: SET_USER_OPTIONS, payload: res });
        })
        .catch(error => {
          dispatch({ type: STOP_LOADING });
          devLog('eska error', error);
        });
    } catch (error) {
      dispatch({ type: STOP_LOADING });
      devLog('error', error);
    }
  };
};

export const GetOrderDetails: any = (payload: any) => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });
      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Post(`/Order/User/OrderDetails`, { orderId: payload })
        ?.then(async (res: any) => {
          dispatch({ type: GET_ORDER_DETAILS, payload: res });
          dispatch({ type: STOP_LOADING });
        })
        .catch(error => {
          dispatch({ type: STOP_LOADING });
          devLog('eska error', error);
        });
    } catch (error) {
      dispatch({ type: STOP_LOADING });
      devLog('error', error);
    }
  };
};

export const GetOrderHistory: any = (payload: any) => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });
      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Post(`orders/history`, { orderId: payload })
        ?.then(async (res: any) => {
          dispatch({ type: GET_ORDER_HISTORY, payload: res });
          dispatch({ type: STOP_LOADING });
        })
        .catch(error => {
          dispatch({ type: STOP_LOADING });
          devLog('eska error', error);
        });
    } catch (error) {
      dispatch({ type: STOP_LOADING });
      devLog('error', error);
    }
  };
};

export const SetUserPropertiesId: any = (payload: any) => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });
      dispatch({ type: SET_USER_PROPERTIES_ID, payload: payload });
      dispatch({ type: STOP_LOADING });
    } catch (error) {
      dispatch({ type: STOP_LOADING });
      devLog('GetUserPropertiesId error', error);
    }
  };
};

export const removeUserPropertiesId: any = () => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });
      dispatch({ type: REMOVE_USER_PROPERTIES_ID });
      dispatch({ type: STOP_LOADING });
    } catch (error) {
      dispatch({ type: STOP_LOADING });
      devLog('GetUserPropertiesId error', error);
    }
  };
};

export const SetUserOptionsLocally: any = (options: any[]) => {
  return async (dispatch: any) => {
    try {
      // dispatch({ type: START_LOADING });

      if (!options || options.length === 0) {
        // Try to load from AsyncStorage
        const storedOptions = await AsyncStorage.getItem(USER_OTPIONS_KEY);
        if (storedOptions) {
          const parsedOptions = JSON.parse(storedOptions);
          dispatch({ type: SET_USER_OPTIONS, payload: parsedOptions });
        }
      } else {
        // Save to AsyncStorage
        if (!options.length) return;
        await AsyncStorage.setItem(USER_OTPIONS_KEY, JSON.stringify(options));
        dispatch({ type: SET_USER_OPTIONS, payload: options });
      }

      // dispatch({ type: STOP_LOADING });
    } catch (error) {
      // dispatch({ type: STOP_LOADING });
      openSnackBar('Failed to sync user options.', false);
      devLog('SetUserOptionsLocally error:', error);
    }
  };
};

export const removeUserOptions: any = (options: any[]) => {
  return async (dispatch: any) => {
    try {
      await AsyncStorage.removeItem(USER_OTPIONS_KEY);
      dispatch({ type: REMOVE_USER_OPTIONS });
    } catch (err) {}
  };
};
