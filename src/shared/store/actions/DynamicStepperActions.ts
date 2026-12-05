import HttpClient from '@/shared/api/http';
import { CompanyId } from '@/shared/config/env';
import { devLog } from '@/shared/utils/logger';
import { sortByOrder, transformControlsFromServer } from '@/shared/utils/helpers';

export const SET_STEPES = 'DynamicStepper/SET_STEPES';
export const SET_CURRENT_STEP = 'DynamicStepper/SET_CURRENT_STEP';
export const SET_REF_COMPONENT_ID = 'DynamicStepper/SET_REF_COMPONENT_ID';
export const REMOVE_STEPES = 'DynamicStepper/REMOVE_STEPES';
export const START_LOADING = 'DynamicStepper/START_LOADING';
export const STOP_LOADING = 'DynamicStepper/STOP_LOADING';
export const SET_FORM_CONTROLS_STEP = 'DynamicStepper/SET_FORM_CONTROLS_STEP';
export const SET_STEPE_RES = 'DynamicStepper/SET_STEPE_RES';

export const SetCurrentStep = (currentStep: any, stepperKey: string) => {
  return {
    type: SET_CURRENT_STEP,
    payload: {
      stepperKey,
      currentStep,
    },
  };
};

export const SetRefComponentId = (
  stepperKey: string,
  refComponentId: string | number,
  StepId?: string | number,
) => {
  return {
    type: SET_REF_COMPONENT_ID,
    payload: {
      stepperKey,
      refComponentId,
      StepId,
    },
  };
};

export const getSteps: any = (ProductId: any) => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });

      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Get(
          `CPAPI/api/ProductsSteps/GetByCriteria?productId=${ProductId}&isMobile=1`,
        )
        ?.then((res: any) => {
          let stepArray = res?.data.map((e: any) => {
            let newElement = {
              load: e.load,
              key: e.id,
              title: e.name,
              order: e.order,
              refComponentId: null,
              formControls: [],
            };
            return newElement;
          });

          let setStepsPayload = {
            stepperKey: ProductId,
            steps: sortByOrder(stepArray),
          };
          let getControlsPayloads = {
            stepId: stepArray[0]?.key,
            companyId: CompanyId,
            stepperKey: ProductId,
          };
          dispatch({ type: SET_STEPES, payload: setStepsPayload });
          dispatch(GetControlsAndRules(getControlsPayloads));
          dispatch({ type: STOP_LOADING });
        })
        .catch((err: any) => {
          dispatch({ type: STOP_LOADING });
          devLog('err', err);
        });
    } catch (error) {
      devLog('Get Steps error', error);
      dispatch({ type: STOP_LOADING });
    }
  };
};

export const GetControlsAndRules: any = (payload: {
  stepId: number | string;
  companyId?: number | string;
  stepperKey: string;
}) => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });
      const { stepId, stepperKey, companyId = CompanyId } = payload;
      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Get(
          `CPAPI/api/ProductsComponents/GetByCriteria?stepId=${stepId}&companyId=${companyId}`,
        )
        ?.then(async (res: any) => {
          dispatch(
            SetRefComponentId(stepperKey, res?.data[0]?.refComponentId, stepId),
          );
          if (!res.data.length) return;
          let rulesRes = await httpClient
            .Get(
              `CPAPI/api/Rules/GetRulesByComponentId/${res?.data[0]?.refComponentId}/${stepId}/${companyId}`,
            )
            ?.then((res: any) => {
              return res;
            })
            .catch((err: any) => {
              dispatch({ type: STOP_LOADING });
              devLog('err', err);
            });

          const memoizedControls = await transformControlsFromServer(
            res?.data[0],
            [],
            rulesRes?.data,
          );
          let setFormPayload = {
            formControls: memoizedControls,
            stepId: stepId,
            stepperKey: stepperKey,
          };

          dispatch({ type: SET_FORM_CONTROLS_STEP, payload: setFormPayload });
          dispatch({ type: STOP_LOADING });
        })
        .catch((err: any) => {
          dispatch({ type: STOP_LOADING });
          devLog('err', err);
        });
    } catch (error) {
      devLog('Get Steps error', error);
      dispatch({ type: STOP_LOADING });
    }
  };
};

export const SetStepRes = (stepperKey: string | number, stepRes: any) => {
  return {
    type: SET_STEPE_RES,
    payload: {
      stepperKey: stepperKey,
      stepRes: stepRes,
    },
  };
};

// export const removeCurrentSteps = (stepperKey: string | number) => {
//   return {
//     type: REMOVE_CURRENT_STEPES,
//     payload: {
//       stepperKey,
//     },
//   };
// };
