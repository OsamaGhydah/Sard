import { getCurrencies } from '@/shared/api/apiMapper';
import { getStatement } from '@/features/policies/api/soa.api';
import { getStatementOfAccounts } from '@/shared/api/sharedSetup.api';
import { AppDispatch } from '@/shared/store/root';
import { devLog } from '@/shared/utils/logger';

const actionPath: string = 'SOA';

export const START_LOADING = `${actionPath}/START_LOADING`;

export const STOP_LOADING = `${actionPath}/STOP_LOADING`;

export const GET_SOA = `${actionPath}/GET_SOA`;

export const GET_CURRENCIES = `${actionPath}/GET_CURRENCIES`;

// #GET POLICIES
export interface IGetSOAPayload {
  branches: string; // comma-separated branch IDs; "" = all
  customerId: string; // backend expects string (e.g., "16451")
  isPosted: 0 | 2; // 0|1|2 as above
  fromDate: string; // ISO 8601 string
  toDate: string; // ISO 8601 string
  currency: string; // ISO 4217 code, e.g., "JOD"
  companyId: number;
  statementType: number; // 1|2
}

export const getSOA = (payload: IGetSOAPayload) => {
  return async (dispatch: AppDispatch): Promise<boolean> => {
    try {
      dispatch({ type: START_LOADING });

      const apiResponse = await getStatementOfAccounts(payload);
      const data = apiResponse?.data ?? [];
      devLog(apiResponse, 'State....');

      dispatch({
        type: GET_SOA,
        payload: data, // unchanged
      });

      return true; // <- success
    } catch (error) {
      devLog('error', error);
      return false; // <- failure (no throw; promise resolves to false)
    } finally {
      dispatch({ type: STOP_LOADING });
    }
  };
};

export const getSOACurrencies = () => {
  return async (dispatch: AppDispatch) => {
    try {
      const apiResponse = await getCurrencies();

      dispatch({
        type: GET_CURRENCIES,
        payload: apiResponse,
      });
    } catch (error) {
      devLog('error', error);
    }
  };
};

export const getCustomerStatement = (payload: any) => {
  return async (dispatch: AppDispatch) => {
    try {
      dispatch({ type: START_LOADING });

      const apiResponse = await getStatement(payload);

      return apiResponse; // <- success
    } catch (error) {
      devLog('error', error);
      return null; // <- failure (no throw; promise resolves to false)
    } finally {
      dispatch({ type: STOP_LOADING });
    }
  };
};
// #
