import { createSlice } from '@reduxjs/toolkit';
import {
  INIT_FIELDS_STATE,
  UPDATE_FIELD_VALUE,
  UPDATE_SELECT_CONFIG,
  UPDATE_FIELD_UI,
  UPDATE_INIT_FIELDS_STATE,
  SHOW_FIELD,
  HIDE_FIELD,
  ENABLE_FIELD,
  DISABLE_FIELD,
  CHANGE_VALIDATIONS,
  UPDATE_SELECT_LIST_VALUES,
  UPDATE_DATA_TABLE_VALUES,
  REMOVE_FORM,
  UPDATE_INITIAL_FORM_VALUE,
  START_LOADING,
  STOP_LOADING,
  ADD_DATA_TABLE_VALUES,
} from '@/shared/forms/store/DynamicFormBuilderActions';
import { ControlsFields } from '@/shared/forms/FormBuilder/FormBuilder.types';

export type FieldControlState = {
  visible: boolean;
  disabled: boolean;
  value: any;
  listItems?: any;
  field?: any;
  validations?: any;
  roles?: any;
};

export type FormScopedState = {
  fields: Record<string, FieldControlState>;
  initial: Record<string, FieldControlState>;
  controlsFields: ControlsFields[];
  formValue: Record<string, any>;
  initialFormValue: Record<string, any>;
  integrationObject: Record<string, any>;
  loadDataSourceObject: Record<string, any>;
  loadExecuteDataTableObject: Record<string, any>;
  isloading: boolean;
};

export type DynamicFormBuilderStateType = {
  [formKey: string]: FormScopedState;
};

const initialState: DynamicFormBuilderStateType = {};

export const DynamicFormBuilderReducer = createSlice({
  name: 'FormBuilder',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(INIT_FIELDS_STATE, (state, action: any) => {
      const { formKey, fields, useRowForm } = action.payload;

      const initialMap: Record<string, FieldControlState> = {};
      const formValue: Record<string, any> = {};
      const initialFormValue: Record<string, any> = {};
      const integrationObject: Record<string, any> = {};
      const loadDataSourceObject: Record<string, any> = {};
      const loadExecuteDataTableObject: Record<string, any> = {};

      const flatFields = useRowForm
        ? fields.flatMap((row: any) => row.formControls)
        : fields;

      flatFields.forEach((field: any) => {
        const controlName = field?.controlName;

        if (field.type === 'select') {
          const mapList = (arr: any[] = []) =>
            arr.map(el => ({
              ...el,
              key: el[field?.listKey],
              value: el[field?.listValue],
            }));

          let array = field.listItems?.length ? mapList(field.listItems) : [];

          const controlState = {
            visible: field.hiddenField ? !field.hiddenField : true,
            disabled: field.disabled || false,
            value: field.defaultValue ?? '',
            listItems: array || [],
            field,
            roles: field.roles,
            validations: field?.validations || [],
          };

          initialMap[controlName] = controlState;
          formValue[controlName] = field.defaultValue ?? '';
          initialFormValue[controlName] = field.defaultValue ?? '';

          if (field.executeEvent) {
            integrationObject[controlName] = {
              sourceType: field.sourceType,
              postActions: field.extraInformation?.postActions,
              executeEvent: field.extraInformation?.executeEvent,
              dataSource: field.dataSource,
              apiParams: field.apiParams,
              SequenceNo: field.extraInformation?.SequenceNo,
            };
          } else if (field.sourceType == 'api') {
            loadDataSourceObject[controlName] = {
              sourceType: field.sourceType,
              postActions: field.extraInformation?.postActions,
              executeEvent: field.extraInformation?.executeEvent,
              dataSource: field.dataSource,
              apiParams: field.apiParams,
              SequenceNo: field.extraInformation?.SequenceNo,
            };
          }

          return;
        }

        // -------- DATATABLE ----------------
        if (field.type === 'DataTable') {
          let array = field.listItems.length && field.listItems;

          const controlState = {
            visible: field.hiddenField ? !field.hiddenField : true,
            disabled: field.disabled || false,
            value: field.defaultValue ?? '',
            listItems: array || [],
            field,
            roles: field.roles,
            validations: field?.validations || [],
          };

          initialMap[controlName] = controlState;
          formValue[controlName] = field.defaultValue ?? '';
          initialFormValue[controlName] = field.defaultValue ?? '';

          loadExecuteDataTableObject[controlName] = {
            sourceType: field.sourceType,
            postActions: field.extraInformation?.postActions,
            executeEvent: field.extraInformation?.executeEvent,
            dataSource: field.dataSource,
            apiParams: field.apiParams,
            SequenceNo: field.extraInformation?.SequenceNo,
            controlName: field.controlName,
            dataKey: field.dataKey,
          };

          return;
        }

        // -------- ANY OTHER FIELD ----------------
        const controlState = {
          visible: field.hiddenField ? !field.hiddenField : true,
          disabled: field.disabled || false,
          value: field.defaultValue ?? '',
          field,
          roles: field.roles,
          validations: field?.validations || [],
        };

        initialMap[controlName] = controlState;
        formValue[controlName] = field.defaultValue ?? '';
        initialFormValue[controlName] = field.defaultValue ?? '';
      });

      // --------- FINAL ASSIGN ----------
      state[formKey] = {
        controlsFields: fields,
        fields: { ...initialMap },
        initial: { ...initialMap },
        formValue: { ...formValue },
        initialFormValue: { ...initialFormValue },
        integrationObject: { ...integrationObject },
        loadDataSourceObject: { ...loadDataSourceObject },
        loadExecuteDataTableObject: { ...loadExecuteDataTableObject },
        isloading: state[formKey]?.isloading,
      };
    });

    builder.addCase(UPDATE_SELECT_CONFIG, (state, action: any) => {
      //console.log('UPDATE_SELECT_CONFIG @@@@@@@@@@@@@@@@@@@@@@@@@@@@@');

      const { formKey, controlName, config, shouldReset } = action.payload;
      const form = state[formKey];
      if (!form) return;

      form.controlsFields = form.controlsFields.map(field => {
        if (field.controlName === controlName && field.type === 'select') {
          if (shouldReset) {
            let test = state[formKey].initial[controlName].listItems;
            let test1 = state[formKey].initial[controlName].field;

            return {
              ...field,
              listItems: test,
              ...test1,
            };
          }
          return {
            ...field,
            ...config,
          };
        }
        return field;
      });
    });

    builder.addCase(UPDATE_FIELD_UI, (state, action: any) => {
      // console.log('UPDATE_FIELD UI');

      const { formKey, controlName, newState, shouldReset } = action.payload;
      const form = state[formKey];

      if (!form || !form.fields[controlName]) return;

      if (shouldReset) {
        const original = form.initial[controlName];
        if (original) {
          form.fields[controlName] = original;
        }
        return;
      }

      form.fields[controlName] = {
        ...form.fields[controlName],
        ...newState,
      };
    });

    builder.addCase(UPDATE_FIELD_VALUE, (state, action: any) => {
      const { formKey, fieldName, value } = action?.payload;
      const currentForm = state[formKey];
      const prev = currentForm?.fields[fieldName]?.value;
      if (!currentForm || !currentForm?.fields || prev == value) return state;
      return {
        ...state,
        [formKey]: {
          ...currentForm,
          fields: {
            ...currentForm?.fields,
            [fieldName]: {
              ...currentForm?.fields[fieldName],
              value,
            },
            __forceUpdate: Date.now(),
          },
          formValue: {
            ...currentForm?.formValue,
            [fieldName]: value,
          },
        },
      };
    });

    builder.addCase(UPDATE_INIT_FIELDS_STATE, (state, action: any) => {
      //console.log('UPDATE_INIT_FIELDS_STATE @@@@@@@@@@@@@@@@@@@@@@@@@@@@@');
      const { formKey, fieldName, value, firstLoade } = action.payload;

      const currentInitial = state[formKey]?.initial;
      const currentForm = state[formKey];
      const prev = currentForm.fields[fieldName].listItems;

      if (
        !currentInitial ||
        !currentInitial[fieldName] ||
        JSON.stringify(prev) === JSON.stringify(value)
      )
        return;

      const mapList = (arr: any[] = []) =>
        arr.map((el: any) => {
          return {
            ...el,
            key: el[currentForm.fields[fieldName]?.field.listKey],
            value: el[currentForm.fields[fieldName]?.field.listValue],
          };
        });

      let array = mapList(value);

      if (firstLoade) {
        state[formKey].initial[fieldName] = {
          ...state[formKey].initial[fieldName],
          listItems: array,
        };
      }

      state[formKey].fields[fieldName] = {
        ...state[formKey].fields[fieldName],
        listItems: array,
      };
    });

    builder.addCase(SHOW_FIELD, (state, action: any) => {
      const { formKey, controlName, shouldReset } = action.payload;
      const form = state[formKey];

      if (!form || !form.fields[controlName]) return;

      if (shouldReset) {
        const original = form.initial[controlName];
        if (original) {
          form.fields[controlName] = original;
        }
        return;
      }

      const newState: any = {
        visible: true,
      };
      form.fields[controlName] = {
        ...form.fields[controlName],
        ...newState,
      };
    });

    builder.addCase(HIDE_FIELD, (state, action: any) => {
      const { formKey, controlName, shouldReset } = action.payload;
      const form = state[formKey];
      if (!form || !form.fields[controlName]) return;

      if (shouldReset) {
        const original = form.initial[controlName];
        if (original) {
          form.fields[controlName] = original;
        }
        return;
      }

      const newState: any = {
        visible: false,
      };
      form.fields[controlName] = {
        ...form.fields[controlName],
        ...newState,
      };
    });

    builder.addCase(ENABLE_FIELD, (state, action: any) => {
      const { formKey, controlName, shouldReset } = action.payload;
      const form = state[formKey];


      if (!form || !form.fields[controlName]) return;
      if (shouldReset) {
        const original = form.initial[controlName];
        if (original) {
          form.fields[controlName] = original;
        }
        return;
      }
      const newState: any = {
        disabled: false,
      };
      form.fields[controlName] = {
        ...form.fields[controlName],
        ...newState,
      };
    });

    builder.addCase(DISABLE_FIELD, (state, action: any) => {
      // console.log('DISABLE__');

      const { formKey, controlName, shouldReset } = action.payload;
      const form = state[formKey];
      if (!form || !form.fields[controlName]) return;
      if (shouldReset) {
        const original = form.initial[controlName];
        if (original) {
          form.fields[controlName] = original;
        }
        return;
      }
      const newState: any = {
        disabled: true,
      };
      form.fields[controlName] = {
        ...form.fields[controlName],
        ...newState,
      };
    });

    builder.addCase(CHANGE_VALIDATIONS, (state, action: any) => {
      // console.log('CHANGE VALID');

      const { formKey, fieldName, validations } = action.payload;
      const currentForm = state[formKey];
      if (!currentForm) return;
      return {
        ...state,
        [formKey]: {
          ...currentForm,
          fields: {
            ...currentForm.fields,
            [fieldName]: {
              ...currentForm.fields[fieldName],
              validations: validations,
            },
            __forceUpdate: Date.now(),
          },
        },
      };
    });

    builder.addCase(UPDATE_SELECT_LIST_VALUES, (state, action: any) => {
      const { formKey, fieldName, values, shouldReset } = action.payload;

      const currentForm = state[formKey];
      const prev = currentForm.fields[fieldName].listItems;

      if (shouldReset) {
        const original = currentForm.initial[fieldName];
        if (original) {
          currentForm.fields[fieldName] = original;
        }
        return;
      }

      if (
        !currentForm ||
        !currentForm.fields ||
        JSON.stringify(prev) === JSON.stringify(values)
      )
        return state;

      const mapList = (arr: any[] = []) =>
        arr.map((el: any) => {
          return {
            ...el,
            key: el[currentForm.fields[fieldName]?.field.listKey],
            value: el[currentForm.fields[fieldName]?.field.listValue],
          };
        });

      let array = mapList(values);
      return {
        ...state,
        [formKey]: {
          ...currentForm,
          fields: {
            ...currentForm.fields,
            [fieldName]: {
              ...currentForm.fields[fieldName],
              listItems: array,
            },
            __forceUpdate: Date.now(),
          },
        },
      };
    });

    builder.addCase(UPDATE_DATA_TABLE_VALUES, (state, action: any) => {
      const { formKey, fieldName, values } = action.payload;
      const currentForm = state[formKey];
      if (!currentForm || !currentForm.fields) return state;
      const mapList = (arr: any[] = []) =>
        arr.map((el: any) => {
          return {
            ...el,
            key: el[currentForm.fields[fieldName]?.field.listKey],
            value: el[currentForm.fields[fieldName]?.field.listValue],
          };
        });

      let array = mapList(values);

      return {
        ...state,
        [formKey]: {
          ...currentForm,
          fields: {
            ...currentForm.fields,
            [fieldName]: {
              ...currentForm.fields[fieldName],
              listItems: array,
              _forceUpdate: Date.now(),
            },
          },
        },
      };
    });

    builder.addCase(ADD_DATA_TABLE_VALUES, (state, action: any) => {
      const { formKey, fieldName, value } = action.payload;
      const currentForm = state[formKey];
      if (!currentForm || !currentForm.fields) return state;

      const mapList = (arr: any[] = []) =>
        arr.map((el: any) => {
          return {
            ...el,
            key: el[currentForm.fields[fieldName]?.field.listKey],
            value: el[currentForm.fields[fieldName]?.field.listValue],
          };
        });

      let newArray = mapList(value);

      const existingList = currentForm.fields[fieldName]?.listItems || [];

      const filteredNewArray = newArray.filter((newItem: any) => {
        // إذا ما في id → أضف مباشرة
        if (newItem.id == null) return true;

        // إذا في id → شيك تكرار
        return !existingList.some(
          (existingItem: any) => existingItem.id === newItem.id,
        );
      });

      let combinedArray = [...existingList, ...filteredNewArray];

      return {
        ...state,
        [formKey]: {
          ...currentForm,
          fields: {
            ...currentForm.fields,
            [fieldName]: {
              ...currentForm.fields[fieldName],
              listItems: combinedArray,
              _forceUpdate: Date.now(),
            },
          },
        },
      };
    });

    builder.addCase(UPDATE_INITIAL_FORM_VALUE, (state, action: any) => {
      //console.log('UPDATE_INITIAL_FORM_VALUE');
      const { formKey } = action.payload;
      const currentForm = state[formKey];
      let formValue = state[formKey].formValue;

      if (!currentForm || !currentForm.formValue) return state;

      return {
        ...state,
        [formKey]: {
          ...currentForm,
          initialFormValue: formValue,
        },
      };
    });

    builder.addCase(REMOVE_FORM, (state, action: any) => {
      const { formKey } = action.payload;
      delete state[formKey];
    });

    (builder.addCase(START_LOADING, (state, action: any) => {
      let formValue = state[action.payload];
      if (formValue) {
        state[action.payload].isloading = true;
      }
    }),
      builder.addCase(STOP_LOADING, (state, action: any) => {
        let formValue = state[action.payload];
        if (formValue) {
          state[action.payload].isloading = false;
        }
      }));
  },
}).reducer;
