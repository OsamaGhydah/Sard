import { devLog } from '@/shared/utils/logger';

export const FINISH_LOADING = 'TranslationActions/TranslationDataRetirved';

export const TranslationDataRetirved: any = (payload: any) => {
  return async (dispatch: any) => {
    try {
      dispatch({type: FINISH_LOADING, payload: true});
    } catch (error) {
      devLog(error);
    }
  };
};

