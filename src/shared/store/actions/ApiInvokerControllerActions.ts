import { devLog } from '@/shared/utils/logger';
export const INIT_API_METHODS = 'ApiInvokerController/INIT_API_METHODS';

export const initApiMethods: any = (payload: {
  dataSource: number;
  value: any;
}) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: INIT_API_METHODS, payload});

      devLog(payload,'initApiMethods $$$$$$$$$$$$$$');
      
    } catch (error) {
      devLog('initFieldsState error', error);
    }
  };
};
