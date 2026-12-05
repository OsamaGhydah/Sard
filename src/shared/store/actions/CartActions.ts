import HttpClient from '@/shared/api/http';
import RNRestart from 'react-native-restart';
import { devLog } from '@/shared/utils/logger';
export const ADD_ITEM = 'CART/ADD_ITEM';
export const UPDATE_ITEM = 'CART/UPDATE_ITEM';
export const REMOVE_ITEM = 'CART/REMOVE_ITEM';
export const GET_ITEM = 'CART/GET_ITEM';
export const CHANGE_QUANTITY = 'CART/CHANGE_QUANTITY';
export const SELECT = 'CART/SELECT';
export const DESELECT = 'CART/DESELECT';
export const DESELECT_ALL_ITEM = 'CART/DESELECT_ALL_ITEM';
export const START_LOADING = 'CART/START_LOADING';
export const STOP_LOADING = 'CART/STOP_LOADING';
export const GET_LOYALTY_WALLET = 'CART/GET_LOYALTY_WALLET';
export const GET_WAREHOUSES = 'CART/GET_WAREHOUSES';
export const SET_SHOW_CHECKOUT_STEPPER = 'CART/SET_SHOW_CHECKOUT_STEPPER';
export const REMOVE_CART_ITEMS = 'CART/REMOVE_CART_ITEMS';
export const SEt_OUT_OF_STOCK = 'CART/SetOutOfStock';
export const SET_SHIPPING_ADDRESS = 'CART/setShippingAddress';
export const SET_CART_NUMBER = 'CART/setcartId';
export const SET_CALCULATE_QOUTATION = 'CART/setCalculateQoutation';

export const deactivateAllCarts: any = (restartAppAfterDeactivate = false) => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });
      let httpClient: HttpClient = new HttpClient();
      devLog('hehe');

      httpClient
        .Post(`cart/deactivate-all-carts`, {})
        ?.then(async (res: any) => {
          devLog('hehe2');

          dispatch({ type: REMOVE_CART_ITEMS });
          dispatch({ type: STOP_LOADING });
          if (restartAppAfterDeactivate) {
            await RNRestart.restart();
          }
        })
        .catch(error => {
          devLog('eska error', error);
          dispatch({ type: STOP_LOADING });
        });
    } catch (error) {
      devLog('error', error);
      dispatch({ type: STOP_LOADING });
    }
  };
};
