import { apiMethods } from '@/shared/api/apiInvokerController';
import {
  ActionTypes,
  Operator,
  Validator,
} from '@/shared/forms/FormBuilder/FormFieldEnum';
import { buildApiParams, openSnackBar } from '@/shared/utils/helpers';
import HttpClient from '@/shared/api/http';
import { startGlobalLoader, stopGlobalLoader } from '@/shared/store/actions/IntegrationActions';
import { devLog } from '@/shared/utils/logger';

// ✅ Action Types
export const INIT_FIELDS_STATE = 'FormBuilder/INIT_FIELDS_STATE';
export const UPDATE_FIELD_VALUE = 'FormBuilder/UPDATE_FIELD_VALUE';
export const UPDATE_SELECT_CONFIG = 'FormBuilder/UPDATE_SELECT_CONFIG';
export const UPDATE_FIELD_UI = 'FormBuilder/UPDATE_FIELD_UI';
export const UPDATE_INIT_FIELDS_STATE = 'FormBuilder/UPDATE_INIT_FIELDS_STATE';
export const START_LOADING = 'FormBuilder/START_LOADING';
export const STOP_LOADING = 'FormBuilder/STOP_LOADING';

export const SHOW_FIELD = 'FormBuilder/SHOW_FIELD';
export const HIDE_FIELD = 'FormBuilder/HIDE_FIELD';
export const ENABLE_FIELD = 'FormBuilder/ENABLE_FIELD';
export const DISABLE_FIELD = 'FormBuilder/DISABLE_FIELD';
export const CHANGE_VALIDATIONS = 'FormBuilder/CHANGE_VALIDATIONS';
export const UPDATE_DATA_TABLE_VALUES = 'FormBuilder/UPDATE_DATA_TABLE_VALUES';
export const ADD_DATA_TABLE_VALUES = 'FormBuilder/ADD_DATA_TABLE_VALUES';
export const UPDATE_SELECT_LIST_VALUES =
  'FormBuilder/UPDATE_SELECT_LIST_VALUES';
export const UPDATE_INITIAL_FORM_VALUE =
  'FormBuilder/UPDATE_INITIAL_FORM_VALUE';
export const REMOVE_FORM = 'FormBuilder/REMOVE_FORM';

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

export const applyDependencies = (payload: {
  listKey: string;
  formKey: string;
  dependencies: any[];
  triggerValue: any;
  inputRefs: any;
  setFieldValue: (field: string, value: any) => void;
  dependencyType: string;
  dependencyActionType: ActionTypes;
}) => {
  return async (dispatch: any, getState: any) => {
    const {
      listKey,
      formKey,
      dependencies,
      triggerValue,
      inputRefs,
      setFieldValue,
      dependencyType,
    } = payload;
    const formState = getState().FormBuilder?.[formKey];
    if (!formState) return;
    for (const dep of dependencies) {
      const controlName = dep?.targetKey;
      const fieldState = formState.fields[controlName] || {};
      const controlConfig = formState.controlsFields.find(
        (f: any) => f.controlName === controlName,
      );
      const type = dependencyType || 'id';
      const depValue = dep?.[listKey] ?? dep?.actionId;
      const triggerVal = triggerValue;
      let shouldApply = false;
      // 🟢 TYPE: always → always apply, skip ID checks
      if (type === 'always') {
        shouldApply = true;
      } else if (type === 'value') {
        shouldApply = triggerValue === dep?.actionValue;
      } else {
        // default: match by listKey/id
        shouldApply = !depValue || (triggerVal && depValue === triggerVal);
      }
      const shouldReset = type === 'always' ? !triggerVal : !shouldApply;
      // 🟢 SELECT or RADIO case
      if (controlConfig?.type === 'select' || controlConfig?.type === 'radio') {
        const actionType = dep?.dependencyActionType as ActionTypes;
        const handler = actionHandlers[actionType];
        if (handler) {
          resetFieldValue(dep, dispatch, payload);
          handler(dep, shouldReset, dispatch, payload, formState);
        } else {
          devLog(
            '❗️ No handler for action type',
            dep?.dependencyActionType,
          );
        }
        continue;
      }
      // 🔴 Reset case
      if (shouldReset) {
        const original = formState.initial[dep.targetKey];
        if (original) {
          dispatch(updateFieldValue(formKey, dep.targetKey, original.value));
          setFieldValue(dep.targetKey, original.value);
        }
        continue;
      }
    }
  };
};

export const runAllFieldDependencies = (payload: {
  formKey: string;
  dependencies: any[];
  allValues: any;
  inputRefs: any;
  triggerValue: any;

  setFieldValue: (field: string, value: any) => void;
}) => {
  return async (dispatch: any, getState: any) => {
    const {
      formKey,
      dependencies,
      allValues,
      inputRefs,
      setFieldValue,
      triggerValue,
    } = payload;

    const formState = getState().FormBuilder?.[formKey];
    if (!formState) return;

    for (const dep of dependencies) {
      const controlName = dep.dependentField;
      const fieldState = formState.fields[controlName] || {};
      const controlConfig = formState.controlsFields.find(
        (f: any) => f.controlName === controlName,
      );
      if (!controlConfig) continue;

      const shouldResetValue =
        triggerValue === undefined ||
        triggerValue === null ||
        triggerValue === false ||
        triggerValue === '';
      // 🟢 SELECT or RADIO: update config
      if (controlConfig?.type === 'select' || controlConfig?.type === 'radio') {
        dispatch({
          type: UPDATE_SELECT_CONFIG,
          payload: {
            formKey,
            controlName,
            config: {
              listItems:
                dep.selectProps?.sourceType === 'static'
                  ? dep.selectProps?.listItems
                  : controlConfig.listItems,
              sourceType:
                dep.selectProps?.sourceType || controlConfig.sourceType,
              dataSource:
                dep.selectProps?.dataSource || controlConfig.dataSource,
              apiParams: dep.selectProps?.apiParams || controlConfig.apiParams,
            },
            shouldReset: shouldResetValue,
          },
        });
        continue;
      }

      // 🔵 UI: visible / disabled
      const newState: any = {
        visible:
          dep.hide !== undefined
            ? !dep.hide
            : dep.show !== undefined
              ? dep.show
              : fieldState.visible,
        disabled:
          dep.disable !== undefined
            ? dep.disable
            : dep.enable !== undefined
              ? !dep.enable
              : fieldState.disabled,
      };

      dispatch({
        type: UPDATE_FIELD_UI,
        payload: {
          formKey,
          controlName,
          newState,
          shouldReset: shouldResetValue,
        },
      });

      if (shouldResetValue) {
        const original = formState.initial[controlName];
        if (original) {
          dispatch(updateFieldValue(formKey, controlName, original.value));
          setFieldValue(controlName, original.value);
        }
        continue;
      }

      // 🟢 Set value if exists
      dispatch(updateFieldValue(formKey, controlName, dep.value));
      setFieldValue(controlName, dep.value);
      inputRefs?.current?.[controlName]?.setNativeProps?.({
        text: dep.value,
      });
    }
  };
};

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
    const formState = getState().FormBuilder?.[payload.formKey];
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
          return value != null;
        case Validator.NotExisit:
          return value == null;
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

export const SequenceActionsWithOutDataSource = (payload: {
  formKey: string;
  triggerValue: any;
  inputRefs: any;
  controlName: any;
  refComponentId: any;
  setFieldValue: (field: string, value: any) => void;
}) => {
  return async (dispatch: any, getState: any) => {
    const formState = getState().FormBuilder?.[payload.formKey];
    const controlFielde = formState?.fields;
    const SequenceNo =
      controlFielde?.[payload.controlName]?.field?.extraInformation?.SequenceNo;
    const dataSourceObject = formState.loadDataSourceObject;
    const integration = formState.integrationObject;
    const state = getState();
    const userPropertiesId = getState().UserAccount.userPropertiesId;
    const stepFormValues = formState.formValue;
    const refCompId = payload.refComponentId;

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

    let httpClient: HttpClient = new HttpClient();
    httpClient
      .Post('CPAPI/api/Integrations/ExecuteSequanceTransaction', payloade)
      ?.then((res: any) => {
        const updateData =
          res?.data?.[0]?.formValue ?? res?.data?.formValue ?? {};
        for (const key in updateData) {
          dispatch(updateFieldValue(payload.formKey, key, updateData[key]));
          payload.setFieldValue(key, updateData[key]);
        }
      })
      .catch((err: any) => {
        devLog(err, 'err');
      });

    // for (const key in dataSourceObject) {
    //   if (Object.prototype.hasOwnProperty.call(dataSourceObject, key)) {
    //     const element = dataSourceObject[key];
    //     const apiParams = buildApiParams(element.apiParams, state);
    //     const apiFunc = await apiMethods[element.dataSource];
    //     let fetchedItems = await apiFunc({
    //       ...apiParams,
    //       stepFormValues: [
    //         {
    //           refCompId: refCompId,
    //           formValue: formState.formValue,
    //         },
    //       ],
    //     });
    //     dispatch(updateSelectListValues(payload.formKey, key, fetchedItems));
    //   }
    // }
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
    const formState = getState().FormBuilder?.[payload.formKey];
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
            formValue: formState.formValue,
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

export const SequenceActions: any = (payload: {
  formKey: string;
  refComponentId: any;
  payload: any;
}) => {
  return async (dispatch: any, getState: any) => {
    try {
      const formState = getState().FormBuilder?.[payload.formKey];
      const loadExecuteDataTableObject = formState.loadExecuteDataTableObject;
      const state = getState();
      const payloade = payload.payload;
      const refCompId = payload.refComponentId;
      let httpClient: HttpClient = new HttpClient();
      const res: any = await httpClient.Post(
        'CPAPI/api/Integrations/ExecuteSequanceTransaction',
        payloade,
      );
      if (!res?.data) {
        if (res?.status == 1 || res?.status == 0) {
          openSnackBar(res.errors[0], false, true);
        } else {
          openSnackBar('Somthing went wrong', false, true);
        }
      }

      for (const key in loadExecuteDataTableObject) {
        if (
          Object.prototype.hasOwnProperty.call(loadExecuteDataTableObject, key)
        ) {
          const element = loadExecuteDataTableObject[key];
          const apiParams = buildApiParams(element.apiParams, state);
          const apiFunc = await apiMethods[element.dataSource];
          let fetchedItems = await apiFunc({
            ...apiParams,
            stepFormValues: [
              {
                refCompId: refCompId,
                formValue: formState.formValue,
              },
            ],
          });
          dispatch(updateDataTableValues(payload.formKey, key, fetchedItems));
        }
      }
    } catch (err) {
      devLog('Error in SequenceActions:', err);
    }
  };
};

export const SequenceActionsDelete: any = (payload: {
  formKey: string;
  refComponentId: any;
  payload: any;
}) => {
  return async (dispatch: any, getState: any) => {
    try {
      const formState = getState().FormBuilder?.[payload.formKey];
      const loadExecuteDataTableObject = formState.loadExecuteDataTableObject;
      const state = getState();
      const payloade = payload.payload;
      const refCompId = payload.refComponentId;
      let httpClient: HttpClient = new HttpClient();
      const res = await httpClient.Post(
        'CPAPI/api/Integrations/ExecuteCompoundTransaction',
        payloade,
      );
      for (const key in loadExecuteDataTableObject) {
        if (
          Object.prototype.hasOwnProperty.call(loadExecuteDataTableObject, key)
        ) {
          const element = loadExecuteDataTableObject[key];
          const apiParams = buildApiParams(element.apiParams, state);
          const apiFunc = await apiMethods[element.dataSource];
          let fetchedItems = await apiFunc({
            ...apiParams,
            stepFormValues: [
              {
                refCompId: refCompId,
                formValue: formState.formValue,
              },
            ],
          });
          dispatch(updateDataTableValues(payload.formKey, key, fetchedItems));
        }
      }
    } catch (err) {
      devLog('Error in SequenceActions:', err);
    }
  };
};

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
    const formState = getState().FormBuilder?.[payload.formKey];
    const controlFielde = formState?.fields;
    const SequenceNo =
      controlFielde?.[payload.controlName]?.field?.extraInformation
        ?.integrationId;
    const dataSourceObject = formState?.loadDataSourceObject;
    const integration = formState?.integrationObject;
    const state = getState();
    const userPropertiesId = getState()?.UserAccount?.userPropertiesId;
    const stepFormValues = formState?.formValue;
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
                formValue: formState.formValue,
              },
            ],
          });
          dispatch(updateSelectListValues(payload.formKey, key, fetchedItems));
        }
      }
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

const actionHandlers: Record<
  ActionTypes,
  (
    action: any,
    shouldReset: boolean,
    dispatch: any,
    payload: any,
    formState: any,
  ) => void
> = {
  [ActionTypes.Show]: (action, shouldReset, dispatch, payload, formState) =>
    dispatch({
      type: SHOW_FIELD,
      payload: {
        formKey: payload.formKey,
        controlName: action.targetKey,
        shouldReset: shouldReset,
      },
    }),

  [ActionTypes.Hide]: (action, shouldReset, dispatch, payload, formState) =>
    dispatch({
      type: HIDE_FIELD,
      payload: {
        formKey: payload.formKey,
        controlName: action.targetKey,
        shouldReset,
      },
    }),

  [ActionTypes.Enable]: (action, shouldReset, dispatch, payload, formState) =>
    dispatch({
      type: ENABLE_FIELD,
      payload: {
        formKey: payload.formKey,
        controlName: action.targetKey,
        shouldReset,
      },
    }),

  [ActionTypes.Disable]: (action, shouldReset, dispatch, payload, formState) =>
    dispatch({
      type: DISABLE_FIELD,
      payload: {
        formKey: payload.formKey,
        controlName: action.targetKey,
        shouldReset,
      },
    }),

  [ActionTypes.ChangeValue]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {
    if (shouldReset) {
      const original = formState.initial[action.targetKey];
      if (original) {
        dispatch(
          updateFieldValue(payload.formKey, action.targetKey, original.value),
        );
        payload.setFieldValue(action.targetKey, original.value);
      }
    } else {
      dispatch(
        updateFieldValue(payload.formKey, action.targetKey, action.actionValue),
      );
      payload.setFieldValue(action.targetKey, action.actionValue);
    }
  },

  [ActionTypes.ConvertToRequired]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {
    if (shouldReset) {
      let validationsArray = formState.initial[action.targetKey]?.validations;

      dispatch({
        type: CHANGE_VALIDATIONS,
        payload: {
          formKey: payload.formKey,
          fieldName: action.targetKey,
          validationsArray,
          shouldReset,
        },
      });
    } else {
      let validationsArray = formState.fields[action.targetKey]?.validations;
      let validations = [
        ...validationsArray,
        { type: 'required', params: ['مطلوب'] },
      ];

      dispatch({
        type: CHANGE_VALIDATIONS,
        payload: {
          formKey: payload.formKey,
          fieldName: action.targetKey,
          validations,
          shouldReset,
        },
      });
    }
  },

  [ActionTypes.ConvertToOptional]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {
    if (shouldReset) {
      let validationsArray = formState.initial[action.targetKey]?.validations;

      dispatch({
        type: CHANGE_VALIDATIONS,
        payload: {
          formKey: payload.formKey,
          fieldName: action.targetKey,
          validationsArray,
        },
      });
    } else {
      let validationsArray = formState.fields[
        action.targetKey
      ]?.validations?.reduce((acc: any[], e: any) => {
        if (e.type !== 'required') {
          acc.push(e);
        }
        return acc;
      }, []);

      dispatch({
        type: CHANGE_VALIDATIONS,
        payload: {
          formKey: payload.formKey,
          fieldName: action.targetKey,
          validations: validationsArray,
        },
      });
    }
  },

  [ActionTypes.ChangeListValue]: async (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {
    let fetchedItems = [];
    if (!shouldReset) {
      const element = action.selectProps;
      const apiParams = buildApiParams(element.apiParams, formState);
      const apiFunc = await apiMethods[element.dataSource];
      fetchedItems = await apiFunc({
        ...apiParams,
        stepFormValues: [
          {
            refCompId: 0,
            formValue: formState.formValue,
          },
        ],
      });
    }
    dispatch(
      updateSelectListValues(
        payload.formKey,
        action.targetKey,
        fetchedItems,
        shouldReset,
      ),
    );

    dispatch(updateFieldValue(payload.formKey, action.targetKey, ''));
    payload.setFieldValue(action.targetKey, '');
  },

  [ActionTypes.ShowMessage]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {},
  [ActionTypes.Stop]: (action, shouldReset, dispatch, payload, formState) => {},
  [ActionTypes.PerformAction]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {},
  [ActionTypes.ShowCalculation]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {},
  [ActionTypes.TerminateProcess]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {},
  [ActionTypes.ExecuteIntegration]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {},
  [ActionTypes.FormatDate]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {},
  [ActionTypes.DiscardElement]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {},
  [ActionTypes.SendBV]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {},
  [ActionTypes.Redirect]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {},
  [ActionTypes.ShowCustomMessage]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {},
  [ActionTypes.IgnoreCurrentIntegration]: (
    action,
    shouldReset,
    dispatch,
    payload,
    formState,
  ) => {},
};
