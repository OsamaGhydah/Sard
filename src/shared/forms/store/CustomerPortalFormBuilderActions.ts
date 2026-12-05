import { apiMethods } from '@/shared/api/apiInvokerController';
import {
  ActionTypes,
  Operator,
  Validator,
} from '@/shared/forms/FormBuilder/FormFieldEnum';
import {
  buildApiParams,
  flattenFormValues,
  openSnackBar,
} from '@/shared/utils/helpers';
import HttpClient from '@/shared/api/http';
import { startGlobalLoader, stopGlobalLoader } from '@/shared/store/actions/IntegrationActions';
import { devLog } from '@/shared/utils/logger';

// ✅ Action Types
export const INIT_FIELDS_STATE = 'CustomerPortalFormBuilderActions/INIT_FIELDS_STATE';
export const UPDATE_FIELD_VALUE = 'CustomerPortalFormBuilderActions/UPDATE_FIELD_VALUE';
export const UPDATE_SELECT_CONFIG = 'CustomerPortalFormBuilderActions/UPDATE_SELECT_CONFIG';
export const UPDATE_FIELD_UI = 'CustomerPortalFormBuilderActions/UPDATE_FIELD_UI';
export const UPDATE_INIT_FIELDS_STATE = 'CustomerPortalFormBuilderActions/UPDATE_INIT_FIELDS_STATE';
export const START_LOADING = 'CustomerPortalFormBuilderActions/START_LOADING';
export const STOP_LOADING = 'CustomerPortalFormBuilderActions/STOP_LOADING';

export const SHOW_FIELD = 'CustomerPortalFormBuilderActions/SHOW_FIELD';
export const HIDE_FIELD = 'CustomerPortalFormBuilderActions/HIDE_FIELD';
export const ENABLE_FIELD = 'CustomerPortalFormBuilderActions/ENABLE_FIELD';
export const DISABLE_FIELD = 'CustomerPortalFormBuilderActions/DISABLE_FIELD';
export const CHANGE_VALIDATIONS = 'CustomerPortalFormBuilderActions/CHANGE_VALIDATIONS';
export const UPDATE_DATA_TABLE_VALUES = 'CustomerPortalFormBuilderActions/UPDATE_DATA_TABLE_VALUES';
export const ADD_DATA_TABLE_VALUES = 'CustomerPortalFormBuilderActions/ADD_DATA_TABLE_VALUES';
export const UPDATE_SELECT_LIST_VALUES =
  'CustomerPortalFormBuilderActions/UPDATE_SELECT_LIST_VALUES';
export const UPDATE_INITIAL_FORM_VALUE =
  'CustomerPortalFormBuilderActions/UPDATE_INITIAL_FORM_VALUE';
export const REMOVE_FORM = 'CustomerPortalFormBuilderActions/REMOVE_FORM';

// ✅ Initialize Fields with formKey
export const initFieldsState: any = (payload: {
  formKey: string;
  fields: any[]; // ControlsFields[]
  useRowForm?: boolean;
  initialValue?: any;
}) => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: INIT_FIELDS_STATE, payload });
    } catch (error) {
      devLog('initFieldsState error', error);
    }
  };
};

export const applyDependencies =
  (payload: {
    formKey: string;
    dependencies: any[];
    triggerValue: any;
    inputRefs: any;
    setFieldValue: (field: string, value: any) => void;
  }) =>
  async (dispatch: any, getState: any) => {
    const formState = getState().CustomerPortalFormBuilder?.[payload.formKey];
    if (!formState) return;

    for (const dep of payload.dependencies ?? []) {
      const shouldPass = applyConditions(dep.conditions, payload.triggerValue);

      const shouldReset = !shouldPass;

      for (const action of dep.actions ?? []) {
        const handler = actionHandlers[action.type as ActionTypes];
        if (!handler) continue;

        handler(action, shouldReset, dispatch, payload, formState);
      }
    }
  };

function applyConditions(conditions: any[], value: any) {
  if (!conditions?.length) return true;

  return conditions.reduce((result, cond, index) => {
    const condResult = evaluateCondition(
      value,
      cond.validator,
      cond.validatorValue,
    );

    if (index === 0) return condResult;

    if (cond.operator === Operator.And) {
      return result && condResult;
    }

    if (cond.operator === Operator.Or) {
      return result || condResult;
    }

    return result;
  }, true);
}

export const updateFieldValue = (
  formKey: string | number,
  fieldName: string,
  value: any,
) => {
  return {
    type: UPDATE_FIELD_VALUE,
    payload: {
      formKey,
      fieldName,
      value,
    },
  };
};

export const updateInitFieldsValue = (
  formKey: string | number,
  fieldName: string,
  value: any,
  firstLoade: boolean,
) => {
  return {
    type: UPDATE_INIT_FIELDS_STATE,
    payload: {
      formKey,
      fieldName,
      value,
      firstLoade,
    },
  };
};

export const applyRoles = (payload: {
  listKey: string;
  formKey: string;
  roles: any[];
  triggerValue: any;
  allValues: any;
  inputRefs: any;
  controlName: any;
  setFieldValue: (field: string, value: any) => void;
}) => {
  return async (dispatch: any, getState: any) => {
    const formState = getState().CustomerPortalFormBuilder?.[payload.formKey];
    function applyConditionsToValue(conditions: any, value: any): boolean {
      return conditions?.reduce((result: any, cond: any, index: any) => {
        const condResult = evaluateCondition(
          value,
          cond.validator,
          cond.validatorValue,
        );
        if (index === 0) return condResult;

        const operator = cond.operator;

        switch (operator) {
          case Operator.And:
          case Operator.AndWithBrackets:
            return result && condResult;
          case Operator.Or:
            return result || condResult;
          default:
            return result;
        }
      }, true);
    }

    const isEmpty = (value: any): boolean => {
      return (
        value === null ||
        value === undefined ||
        value === '' ||
        (Array.isArray(value) && value.length === 0)
      );
    };

    const hasValue = (value: any): boolean => !isEmpty(value);

    function evaluateCondition(
      value: any,
      validator: number,
      validatorValue: any,
    ): boolean {
      switch (validator) {
        case Validator.Equal:
          return value == validatorValue;
        case Validator.NotEqual:
          return value != validatorValue;
        case Validator.GreaterThan:
          return value > validatorValue;
        case Validator.LessThan:
          return value < validatorValue;
        case Validator.GreaterOrEqual:
          return value >= validatorValue;
        case Validator.LessOrEqual:
          return value <= validatorValue;
        case Validator.StartsWith:
          return typeof value === 'string' && value.startsWith(validatorValue);
        case Validator.EndsWith:
          return typeof value === 'string' && value.endsWith(validatorValue);
        case Validator.Like:
          return typeof value === 'string' && value.includes(validatorValue);
        case Validator.Exisit:
          return hasValue(value);
        case Validator.NotExisit:
          return isEmpty(value);
        default:
          return false;
      }
    }

    for (let index = 0; index < payload.roles.length; index++) {
      const element = payload.roles[index];
      if (!element.sstActions.length) continue;
      let shouldPass = false;
      let shouldReset = false;
      const isEmpty =
        payload.triggerValue == null ||
        payload.triggerValue === '' ||
        payload.triggerValue === undefined ||
        payload.triggerValue?.length === 0;

      if (!isEmpty) {
        shouldPass = applyConditionsToValue(
          element.sstConditions,
          payload.triggerValue,
        );
      } else {
        shouldReset = true;
      }

      if (shouldPass || shouldReset) {
        for (let i = 0; i < element.sstActions.length; i++) {
          const action = element.sstActions[i];
          const actionType = action.actionType as ActionTypes;
          const handler = actionHandlers[actionType];
          if (handler) {
            resetFieldValue(action, dispatch, payload);
            handler(action, shouldReset, dispatch, payload, formState);
          } else {
            devLog('❗️ No handler for action type', action.actionType);
          }
        }
      }
    }
  };
};

export const applyAffectedControls = (payload: {
  formKey: string;
  triggerValue: any;
  inputRefs: any;
  controlName: any;
  refComponentId: any;
  setFieldValue: (field: string, value: any) => void;
  affectedControls: any;
}) => {
  return async (dispatch: any, getState: any) => {
    const formState = getState().CustomerPortalFormBuilder?.[payload.formKey];
    const controlFielde = formState?.fields;
    const state = getState();
    const refCompId = payload.refComponentId;

    for (let index = 0; index < payload.affectedControls.length; index++) {
      const key = payload.affectedControls[index];
      const element = controlFielde?.[key]?.field;
      if (!element) continue;
      const apiParams = buildApiParams(element.apiParams, state);
      const apiFunc = await apiMethods[element.dataSource];
      let fetchedItems = await apiFunc({
        ...apiParams,
        stepFormValues: [
          {
            refCompId: refCompId,
            formValue: normalizeFileUploadValuesForSubmit(formState.formValue),
          },
        ],
      });
      dispatch(updateSelectListValues(payload.formKey, key, fetchedItems));
    }
  };
};

export const updateSelectListValues = (
  formKey: string | number,
  fieldName: string,
  values: any,
  shouldReset?: any,
) => {
  return {
    type: UPDATE_SELECT_LIST_VALUES,
    payload: {
      formKey,
      fieldName,
      values,
      shouldReset,
    },
  };
};

export const updateDataTableValues = (
  formKey: string | number,
  fieldName: string,
  values: any,
) => {
  return {
    type: UPDATE_DATA_TABLE_VALUES,
    payload: {
      formKey,
      fieldName,
      values,
    },
  };
};

export const addDataTableValues = (
  formKey: string | number,
  fieldName: string,
  value: any,
) => {
  return {
    type: ADD_DATA_TABLE_VALUES,
    payload: {
      formKey,
      fieldName,
      value,
    },
  };
};

const normalizeFileUploadValuesForSubmit = (value: any): any => {
  if (Array.isArray(value)) {
    return value.map(normalizeFileUploadValuesForSubmit);
  }

  if (value && typeof value === 'object') {
    if ('name' in value && 'base64' in value) {
      return value.name;
    }

    return Object.keys(value).reduce((acc: Record<string, any>, key) => {
      acc[key] = normalizeFileUploadValuesForSubmit(value[key]);
      return acc;
    }, {});
  }

  return value;
};

const normalizeTransactionPayloadForSubmit = (payload: any) => ({
  ...payload,
  stepFormValues: payload?.stepFormValues?.map((stepFormValue: any) => ({
    ...stepFormValue,
    formValue: normalizeFileUploadValuesForSubmit(stepFormValue?.formValue),
  })),
});

export const executeSequanceTransaction = (payload: {
  formKey: string;
  controlName: any;
  refComponentId: any;
  executeDataSourceObject: boolean;
  showMassage: boolean;
  setFieldValue: (field: string, value: any, b: boolean) => void;
  affectedControlKeys?: any;
}) => {
  return async (dispatch: any, getState: any) => {
    const formState = getState().CustomerPortalFormBuilder?.[payload.formKey];
    const controlFielde = formState?.fields;
    const SequenceNo =
      controlFielde?.[payload.controlName]?.field?.extraInformation
        ?.integrationId;
    const dataSourceObject = formState?.loadDataSourceObject;
    const integration = formState?.integrationObject;
    const state = getState();
    const userPropertiesId = getState()?.UserAccount?.userPropertiesId;
    const stepFormValues = normalizeFileUploadValuesForSubmit(
      formState?.formValue,
    );
    const refCompId = payload?.refComponentId;

    const payloade = {
      userPropertiesId: userPropertiesId,
      sequenceId: SequenceNo,
      stepFormValues: [
        {
          refCompId: refCompId,
          formValue: stepFormValues,
        },
      ],
      documentTypeId: 0,
      files: [],
    };

    dispatch(startGlobalLoader());
    let httpClient: HttpClient = new HttpClient();
    httpClient
      .Post('CPAPI/api/Integrations/ExecuteSequanceTransaction', payloade)
      ?.then(async (res: any) => {
        devLog(res, 'Res....');

        let updateData = res?.data[0]?.formValue;
        for (const key in updateData) {
          payload?.setFieldValue(key, updateData[key], false);
          dispatch(updateFieldValue(payload?.formKey, key, updateData[key]));
        }
        if (payload?.showMassage) {
          if (res?.data?.status == 1) {
            openSnackBar(res?.data?.data?.errors[0], true, true);
          } else {
            openSnackBar('Somthing went wrong', false, true);
          }
        }

        if (payload.affectedControlKeys) {
          if ((res?.status == 1 || res?.data == null) && res?.data.length) {
            dispatch(
              addDataTableValues(
                payload?.formKey,
                payload?.affectedControlKeys,
                res?.data,
              ),
            );
          } else {
            openSnackBar('Something went wrong', false);
          }
        }
        dispatch(stopGlobalLoader());
      })
      .catch((err: any) => {
        dispatch(stopGlobalLoader());
        devLog(err, 'err');
      });

    if (payload.executeDataSourceObject) {
      for (const key in dataSourceObject) {
        if (Object.prototype.hasOwnProperty.call(dataSourceObject, key)) {
          const element = dataSourceObject[key];
          const apiParams = buildApiParams(element.apiParams, state);
          const apiFunc = await apiMethods[element.dataSource];
          let fetchedItems = await apiFunc({
            ...apiParams,
            stepFormValues: [
              {
                refCompId: refCompId,
                formValue: normalizeFileUploadValuesForSubmit(
                  formState.formValue,
                ),
              },
            ],
          });
          dispatch(updateSelectListValues(payload.formKey, key, fetchedItems));
        }
      }
    }
  };
};

export const StepLoad: any = (payload: {
  stepId: number | string;
  userPropertiesId: number | string;
  formKey: number | string;
  formikRef?: any;
}) => {
  return async (dispatch: any) => {
    try {
      const { stepId, userPropertiesId, formKey } = payload;
      

      dispatch({ type: START_LOADING, payload: formKey });
      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Get(
          `CPAPI/api/Integrations/StepLoad?stepId=${stepId}&userPropertiesId=${userPropertiesId}`,
        )
        ?.then(async (res: any) => {
          let arrayOfStepLoadRes: any;
          if (res.data) {
            arrayOfStepLoadRes = await flattenFormValues(res.data);
          } else if (res.errors) {
            const innerArray = JSON.parse(res.errors[0]);
            const messages = innerArray.map((item: any) => item.message);
            openSnackBar(messages, false);
          }

          let reducerPayload = {
            formKey: formKey,
          };
          for (const key in arrayOfStepLoadRes) {
            if (arrayOfStepLoadRes[key]) {
              dispatch(
                updateFieldValue(
                  payload?.formKey,
                  key,
                  arrayOfStepLoadRes[key],
                ),
              );
              payload.formikRef?.current?.setFieldValue(
                key,
                arrayOfStepLoadRes[key],
                false,
              );
            }
          }
          dispatch({
            type: UPDATE_INITIAL_FORM_VALUE,
            payload: reducerPayload,
          });
          dispatch({ type: STOP_LOADING, payload: formKey });
        })
        .catch((err: any) => {
          dispatch({ type: STOP_LOADING, payload: formKey });
          devLog('err', err);
        });
    } catch (error) {
      devLog('Get Steps error', error);
      dispatch({ type: STOP_LOADING, payload: payload.formKey });
    }
  };
};

export const removeForm = (formKey: string | number) => {
  return {
    type: REMOVE_FORM,
    payload: {
      formKey,
    },
  };
};

export const resetFieldValue = (action: any, dispatch: any, payload: any) => {
  dispatch(updateFieldValue(payload.formKey, action.targetKey, ''));
  payload.setFieldValue(action.targetKey, '');
};

const actionHandlers: Partial<
  Record<
    ActionTypes,
    (
      action: any,
      shouldReset: boolean,
      dispatch: any,
      payload: any,
      formState: any,
      Attributes?: any,
    ) => void
  >
> = {
  [ActionTypes.Show]: (a, r, d, p) =>
    d({
      type: SHOW_FIELD,
      payload: { formKey: p.formKey, controlName: a.targetKey, shouldReset: r },
    }),

  [ActionTypes.Hide]: (a, r, d, p) =>
    d({
      type: HIDE_FIELD,
      payload: { formKey: p.formKey, controlName: a.targetKey, shouldReset: r },
    }),

  [ActionTypes.Enable]: (a, r, d, p) =>
    d({
      type: ENABLE_FIELD,
      payload: { formKey: p.formKey, controlName: a.targetKey, shouldReset: r },
    }),

  [ActionTypes.Disable]: (a, r, d, p) =>
    d({
      type: DISABLE_FIELD,
      payload: { formKey: p.formKey, controlName: a.targetKey, shouldReset: r },
    }),

  [ActionTypes.ChangeValue]: (a, r, d, p, state) => {
    const val = r ? state.initial[a.targetKey]?.value : a.actionValue;

    d(updateFieldValue(p.formKey, a.targetKey, val));
    p.setFieldValue(a.targetKey, val);
  },

  [ActionTypes.ConvertToRequired]: (a, r, d, p, state) => {
    const validations = r
      ? state.initial[a.targetKey]?.validations
      : [
          ...(state?.fields[a.targetKey]?.validations || []),
          { type: 'required', params: ['مطلوب'] },
        ];

    d({
      type: CHANGE_VALIDATIONS,
      payload: {
        formKey: p.formKey,
        fieldName: a.targetKey,
        validations,
      },
    });
  },

  [ActionTypes.ConvertToOptional]: (action, r, dispatchFn, params, state) => {
    const validations = r
      ? state.initial[action.targetKey]?.validations || []
      : (state?.fields[action.targetKey]?.validations || []).filter(
          (v: any) => v.type !== 'required',
        );

    dispatchFn({
      type: CHANGE_VALIDATIONS,
      payload: {
        formKey: params.formKey,
        fieldName: action.targetKey,
        validations,
      },
    });
  },

  [ActionTypes.ChangeListValue]: async (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
    Attributes,
  ) => {
    let fetchedItems = [];

    if (!shouldReset) {
      fetchedItems =
        await payload?.Attributes?.extraFunctions?.fetchFunction?.[
          action.targetKey
        ]?.();
    }

    dispatch(
      updateSelectListValues(
        payload.formKey,
        action.targetKey,
        fetchedItems,
        shouldReset,
      ),
    );

    if (!payload?.Attributes?.firstLoade) {
      dispatch(updateFieldValue(payload.formKey, action.targetKey, ''));
      payload.setFieldValue(action.targetKey, '');
    }
  },
};

function evaluateCondition(
  value: any,
  validator: number,
  validatorValue?: any,
): boolean {
  switch (validator) {
    case Validator.Equal:
      return value == validatorValue;
    case Validator.NotEqual:
      return value != validatorValue;
    case Validator.GreaterThan:
      return value > validatorValue;
    case Validator.LessThan:
      return value < validatorValue;
    case Validator.GreaterOrEqual:
      return value >= validatorValue;
    case Validator.LessOrEqual:
      return value <= validatorValue;
    case Validator.StartsWith:
      return typeof value === 'string' && value.startsWith(validatorValue);
    case Validator.EndsWith:
      return typeof value === 'string' && value.endsWith(validatorValue);
    case Validator.Like:
      return typeof value === 'string' && value.includes(validatorValue);
    case Validator.Exisit:
      return value != null;
    case Validator.NotExisit:
      return value == null;
    case Validator.NotEmpty:
      return value != null && value !== ''; // <--- تحقق أن القيمة موجودة وليست فارغة
    default:
      return false;
  }
}
