import HttpClient from '@/shared/api/http';
import { devLog } from '@/shared/utils/logger';
export const GET_PROVIDERS = 'Integration/GET_PROVIDERS';
export const SET_SEARCH_PROVIDER_FORM_VALUE =
  'Integration/SET_SEARCH_PROVIDER_FORM_VALUE';
export const CLEAR_PROVIDERS = 'Integration/CLEAR_PROVIDERS';

export const START_GLOBAL_LOADING = 'Integration/START_GLOBAL_LOADING';
export const STOP_GLOBAL_LOADING = 'Integration/STOP_GLOBAL_LOADING';

export const SetSearchProviderFormValues: any = (payload: any) => {
  return async (dispatch: any, getState: any) => {
    dispatch({ type: SET_SEARCH_PROVIDER_FORM_VALUE, payload });
  };
};

export const startGlobalLoader = () => {
  return async (dispatch: any) => {
    dispatch({ type: START_GLOBAL_LOADING });
  };
};

export const stopGlobalLoader = () => {
  return async (dispatch: any) => {
    dispatch({ type: STOP_GLOBAL_LOADING });
  };
};

export const InvokeDataSource = (dataSourceId: Number, payload: any) => {
  let client: HttpClient = new HttpClient();
  devLog('TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT');

  return client.Post('ApiInvoker/Invoke/' + dataSourceId, payload);
};
