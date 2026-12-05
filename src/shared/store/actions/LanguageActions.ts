import { devLog } from '@/shared/utils/logger';

export const START_LOADING = 'Language/setStartLoading';
export const STOP_LOADING = 'Language/setStopLoading';
export const SET_SELECTED_LANGUAGE = 'Language/setSelectedLanguage';
export const SET_IS_RTL = 'Language/LanguagesetIsRTL';
export const SET_CULTURE_ID = 'Language/setCultureIdStor';
export const START_LANGUAGE_SWITCH = 'Language/START_LANGUAGE_SWITCH';
export const END_LANGUAGE_SWITCH = 'Language/END_LANGUAGE_SWITCH';

export const setCultureIdStor: any = ( payload: string) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: SET_CULTURE_ID, payload: payload});
    } catch (error) {
      devLog('setSelectedLanguage error', error);
      dispatch({type: STOP_LOADING});
    }
  };
};



export const setSelectedLanguage: any = ( payload: string) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: SET_SELECTED_LANGUAGE, payload: payload});
    } catch (error) {
      devLog('setSelectedLanguage error', error);
      dispatch({type: STOP_LOADING});
    }
  };
};


export const setIsRTL: any = ( payload: boolean) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: SET_IS_RTL, payload: payload});
    } catch (error) {
      devLog('setSelectedLanguage error', error);
      dispatch({type: STOP_LOADING});
    }
  };
};





export const setStartLoading: any = () => {
  return async (dispatch: any) => {
    try {
      dispatch({type: START_LOADING});
    } catch (error) {
      dispatch({type: STOP_LOADING});
    }
  };
};




export const setStopLoading: any = () => {
  return async (dispatch: any) => {
    try {
      dispatch({type: STOP_LOADING});
    } catch (error) {
      dispatch({type: STOP_LOADING});
    }
  };
};

export const startLanguageSwitch: any = () => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LANGUAGE_SWITCH });
    } catch (error) {
      devLog('startLanguageSwitch error', error);
    }
  };
};

export const endLanguageSwitch: any = () => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: END_LANGUAGE_SWITCH });
    } catch (error) {
      devLog('endLanguageSwitch error', error);
    }
  };
};
