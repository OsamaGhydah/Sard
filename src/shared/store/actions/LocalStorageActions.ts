import AsyncStorage from '@react-native-async-storage/async-storage';
import { devLog } from '@/shared/utils/logger';

export const FETCH_ASYNC_STORAGE = 'LocalStorage/FETCH_ASYNC_STORAGE';
export const UPDATE_KEY_DATA = 'LocalStorage/UPDATE_KEY_DATA';
export const START_LOADING = 'LocalStorage/TOGGLE_LOADING';
export const STOP_LOADING = 'LocalStorage/STOP_LOADING';

export const FetchAsyncStorage: any = () => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });
      
      const keys = await AsyncStorage.getAllKeys();
      const AsyncData = await AsyncStorage.multiGet(keys);

      let result: Record<string, any> = {};
      AsyncData.forEach(item => {
        // item[0] = key, item[1] = value
        result[item[0]] = item[1];
      });

      dispatch({ type: FETCH_ASYNC_STORAGE, payload: result });
      devLog(result, 'KEYS <');
      
      dispatch({ type: STOP_LOADING });
      return result; // IMPORTANT: return something so you can await
    } catch (error) {
      devLog(error);
      dispatch({ type: STOP_LOADING });
      throw error; // so we can catch it if needed
    }
  };
};

export const UpdateKeyData: any = (key: string, data: any) => {
  return async (dispatch: any) => {
    dispatch({type: UPDATE_KEY_DATA, payload: {key, data}});
  };
};
