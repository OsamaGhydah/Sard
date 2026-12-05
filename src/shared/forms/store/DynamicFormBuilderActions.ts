import { ActionTypes } from '@/shared/forms/FormBuilder/FormFieldEnum';
import { devLog } from '@/shared/utils/logger';
import {
  Operator,
  Validator,
} from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilderEnum';

// ================= TYPES =================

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

// ================= INIT =================

export const initFieldsState =
  (payload: {
    formKey: string;
    fields: any[];
    useRowForm?: boolean;
    initialValue?: any;
  }) =>
  async (dispatch: any) => {
    try {
      dispatch({ type: INIT_FIELDS_STATE, payload });
    } catch (error) {
      devLog('initFieldsState error', error);
    }
  };

// ================= DEPENDENCIES =================

// export const applyDependencies =
//   (payload: {
//     listKey: string;
//     formKey: string;
//     dependencies: any[];
//     triggerValue: any;
//     inputRefs: any;
//     setFieldValue: (field: string, value: any) => void;
//     dependencyType: string;
//     Attributes: any;
//   }) =>
//   async (dispatch: any, getState: any) => {
//     const {
//       listKey,
//       formKey,
//       dependencies,
//       triggerValue,
//       setFieldValue,
//       dependencyType,
//       Attributes,
//     } = payload;

//     const formState = getState().FormBuilder?.[formKey];
//     if (!formState) return;

//     const controlsMap = Object.fromEntries(
//       formState.controlsFields.map((f: any) => [f.controlName, f]),
//     );

//     for (const dep of dependencies) {
//       const controlName = dep?.targetKey;
//       const controlConfig = controlsMap[controlName];

//       console.log(dep, 'dep $$$$$$$$$$$$$$$$$$$$$');
//       console.log(payload, 'dep $$$$$$$$$$$$$$$$$$$$$');
//       console.log(controlsMap, 'controlsMap $$$$$$$$$$$$$$$$$$$$$');

//       const type = dependencyType || 'id';
//       const depValue = dep?.[listKey] ?? dep?.actionId;

//       let shouldApply = false;

//       if (type === 'always') shouldApply = true;
//       else if (type === 'value')
//         shouldApply = triggerValue === dep?.actionValue;
//       else shouldApply = !depValue || depValue === triggerValue;

//       const shouldReset = type === 'always' ? !triggerValue : !shouldApply;

//       const actionType = dep?.dependencyActionType as ActionTypes;
//       const handler = actionHandlers[actionType];
//       if (!handler) continue;

//       if (shouldReset) {
//         resetFieldValue(dep, dispatch, payload, getState);
//       }

//       handler(dep, shouldReset, dispatch, payload, formState, Attributes);
//     }
//   };

export const applyDependencies =
  (payload: {
    formKey: string;
    dependencies: any[];
    triggerValue: any;
    inputRefs: any;
    setFieldValue: (field: string, value: any) => void;
  }) =>
  async (dispatch: any, getState: any) => {
    const formState = getState().FormBuilder?.[payload.formKey];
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

// ================= UPDATE VALUE =================

export const updateFieldValue = (
  formKey: string | number,
  fieldName: string,
  value: any,
) => ({
  type: UPDATE_FIELD_VALUE,
  payload: { formKey, fieldName, value },
});

// ================= UPDATE INIT =================

export const updateInitFieldsValue = (
  formKey: string | number,
  fieldName: string,
  value: any,
  firstLoade: boolean,
) => ({
  type: UPDATE_INIT_FIELDS_STATE,
  payload: { formKey, fieldName, value, firstLoade },
});

// ================= SELECT LIST =================

export const updateSelectListValues = (
  formKey: string | number,
  fieldName: string,
  values: any,
  shouldReset?: any,
) => {
  if (!Array.isArray(values)) values = [];

  return {
    type: UPDATE_SELECT_LIST_VALUES,
    payload: { formKey, fieldName, values, shouldReset },
  };
};

// ================= BULK VALUES =================

export const updateFieldsValues =
  (payload: { values: any; formKey: any; formikRef: any }) =>
  async (dispatch: any) => {
    try {
      const { values, formKey, formikRef } = payload;

      for (const key in values) {
        if (values[key] !== undefined) {
          dispatch(updateFieldValue(formKey, key, values[key]));
          formikRef?.current?.setFieldValue(key, values[key], true);
        }
      }

      setTimeout(() => {
        for (const key in values) {
          if (values[key] !== undefined) {
            formikRef?.current?.setFieldTouched(key, true, true);
          }
        }
      }, 50);
    } catch (error) {
      devLog('updateFieldsValues error', error);
      dispatch({ type: STOP_LOADING, payload: payload.formKey });
    }
  };

// ================= DISABLE FIELDS =================

export const updateFieldsDisabledState =
  (payload: { formKey: string; values: Record<string, boolean> }) =>
  (dispatch: any) => {
    const { formKey, values } = payload;

    Object.entries(values).forEach(([controlName, shouldDisable]) => {
      dispatch({
        type: shouldDisable ? DISABLE_FIELD : ENABLE_FIELD,
        payload: { formKey, controlName, shouldReset: false },
      });
    });
  };

// ================= ACTION HANDLERS =================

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
          ...(state.fields[a.targetKey]?.validations || []),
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
      : (state.fields[action.targetKey]?.validations || []).filter(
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
