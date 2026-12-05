import { loadTrafficClaim } from '@/shared/api/apiMapper';
import { AppDispatch } from '@/shared/store/root';
import { devLog } from '@/shared/utils/logger';

const actionPath: string = 'Claims';

export const START_LOADING = `${actionPath}/START_LOADING`;

export const STOP_LOADING = `${actionPath}/STOP_LOADING`;

export const GET_CLAIIMS = `${actionPath}/GET_CLAIMS`;

export const REMOVE_CLAIMS = `${actionPath}/REMOVE_CLAIMS`;

export const getClaims = (
  CustomerID: number,
  ClassID: number = 0,
  PolicyType: number = 0,
) => {
  return async (dispatch: AppDispatch) => {
    try {
      dispatch({ type: START_LOADING });

      const apiResponse = await loadTrafficClaim(
        CustomerID,
        ClassID,
        PolicyType,
      );

      const data = apiResponse ?? [];

      dispatch({
        type: GET_CLAIIMS,
        payload: data,
      });
    } catch (error) {
      devLog('error', error);
      dispatch({ type: STOP_LOADING });
    }
  };
};

export const emptyClaims = () => {
  return async (dispatch: AppDispatch) => {
    dispatch({ type: REMOVE_CLAIMS });
  };
};
// #
