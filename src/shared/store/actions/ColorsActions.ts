import { devLog } from '@/shared/utils/logger';
export const SET_COLORS = 'setColor/ColorsActions';


export const setColors: any = (payload:any) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: SET_COLORS, payload: payload});
    } catch (error) {
      devLog('error', error);
    }
  };
};
