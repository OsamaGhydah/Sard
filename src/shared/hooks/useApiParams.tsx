// useApiParams.ts
import { getNestedValueFromPath } from '@/shared/utils/helpers';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { shallowEqual, useSelector } from 'react-redux';


export interface ApiParam {
  type: 'fromStore' | 'parameter';
  reducer?: string;
  path?: string;
  target: string;
  value?: any;
}

export const useApiParams = (apiParamsConfig?: ApiParam[]): Record<string, any> => {
  return useSelector((state: SystemReducerStatesType | any) => {
    if (!apiParamsConfig) return {};

    const params: Record<string, any> = {};

    apiParamsConfig.forEach((param:any) => {
      if (param.type === 'fromStore') {
        const reducerState = state?.[param?.reducer];
        const nestedValue = getNestedValueFromPath(reducerState, param?.path);
        params[param.target] = nestedValue;
      } else if (param.type === 'parameter') {
        params[param.target] = param.value;
      }
    });

    return params;
  },shallowEqual);
};

