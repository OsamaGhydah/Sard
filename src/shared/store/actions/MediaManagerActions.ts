import { devLog } from '@/shared/utils/logger';

export const GET_HOME_BANNER = 'MediaManager/GetHomeBanner';
export const TOGGLE_LOADING = 'MediaManager/ToggleLoading';
export const GET_HOME_CATEGORY = 'MediaManager/GetHomecategory';



export const SetHomeBanner: any = ( payload: boolean) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: GET_HOME_BANNER, payload: payload});
    } catch (error) {
      devLog('setSelectedLanguage error', error);
    }
  };
};
