import React, {useEffect, useState} from 'react';
import SearchForm, {
  ControlsFields,
} from '@/shared/forms/SearchForm/SearchForm';
import {GetAllFormItemsForWeb, submitForm} from '@/shared/api/pricing.api';
import {View, ActivityIndicator, Text, StyleSheet} from 'react-native';
import {insideMargin} from '@/shared/theme/globalStyles';
import {EPricingCriteriaInputTypes} from '@/shared/constants/DynamicFormEnums';
import {openSnackBar} from '@/shared/utils/helpers';
import { devLog } from '@/shared/utils/logger';

interface DynamicFormProps {
  formId: number | null;
  onClose?: any;
  onFormLoaded?: (formName: string) => void; //Ex: Pass name for parent to viwe it .
  setIsFormSubmitting?: any;
}

export const DynamicForm: React.FC<DynamicFormProps> = ({
  formId,
  onClose,
  onFormLoaded,
  setIsFormSubmitting,
}) => {
  const [formName, setFormName] = useState('');
  const [controlFields, setControlFields] = useState<ControlsFields[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  devLog(formId, '__');

  useEffect(() => {
    if (!formId) {
      return;
    }
    fetchFormItems();
  }, [formId]);

  const fetchFormItems = async () => {
    try {
      setLoading(true);
      devLog(formId, 'FFFF');

      const formRes: any = await GetAllFormItemsForWeb(formId);

      if (formRes?.length > 0) {
        setFormName(formRes[0].name);
        generateFormControls(formRes[0].formFields);
        if (onFormLoaded) {
          onFormLoaded(formRes[0].name);
        }
      } else {
        setError('No form data found.');
      }
    } catch (err) {
      setError('Failed to load form data.');
    } finally {
      setLoading(false);
    }
  };

  const generateFormControls = (formFields: any[]) => {
    const controls = formFields
      .map(createFieldControl)
      .filter(Boolean) as ControlsFields[];
    setControlFields(controls);
  };

  const createFieldControl = (field: any): ControlsFields | null => {
    const validations = parseValidations(field?.validations);
    const info = JSON.parse(field.additionalInfo || '{}');

    switch (field.inputType) {
      case EPricingCriteriaInputTypes.Text:
        return createTextField(field, 'string', validations);
      case EPricingCriteriaInputTypes.Number:
      case EPricingCriteriaInputTypes.Currency:
        return createTextField(field, 'number', validations);
      case EPricingCriteriaInputTypes.Date:
        return createDateField(field, validations, info);
      case EPricingCriteriaInputTypes.Option:
        return createSelectField(field, validations);
      default:
        return null;
    }
  };

  const parseValidations = (v: string) => {
    if (!v) {
      return [];
    }
    const json = JSON.parse(v) || '{}';
    const rules: any[] = [];

    if (json.required) {
      rules.push({
        type: 'required',
        params: [json.requiredMessage || 'Required'],
      });
    }
    if (json.pattern) {
      rules.push({
        type: 'pattern',
        pattern: json.pattern,
        params: [json.patternMessage],
      });
    }

    if (json.minLength) {
      rules.push({
        type: 'min',
        params: [json.minLength, json.minLengthMessage],
      });
    }

    if (json.maxLength) {
      rules.push({
        type: 'max',
        params: [json.maxLength, json.maxLengthMessage],
      });
    }

    return rules;
  };

  const onSubmit = async (values: any, isValid: any) => {
    // console.log(values, 'Values , ...');

    try {
      setIsFormSubmitting ? setIsFormSubmitting(true) : null;
      if (!isValid) {
        setIsFormSubmitting ? setIsFormSubmitting(false) : null;

        return;
      }

      const result = controlFields.map(field => ({
        formFieldName: field.controlName,
        value: values[field.controlName],
        formFieldId: (field as any).id,
        inputType: (field as any).formControlType,
        // ..
        subCategoryId: 0,
        currencyRatesId: 0,
      }));
      devLog(result, 'Result..');
      await submitForm(formId, result);
      setIsFormSubmitting ? setIsFormSubmitting(false) : null;
      openSnackBar('Form Submitted', true, true);
      onClose();
    } catch (err: any) {
      // Err
      devLog(err.response, 'EEEEEErrrr');
      setIsFormSubmitting ? setIsFormSubmitting(false) : null;
      onClose();

      const message = err?.response?.data?.message || 'Somthing went wrong';
      openSnackBar(message, false, true);
    }
  };

  const createTextField = (
    data: any,
    validationType: 'string' | 'number',
    validations: any[],
  ): ControlsFields => ({
    ...({
      id: data.id,
      formControlType: data.inputType,
    } as any),
    type: 'text',
    labelStyle: {marginHorizontal: insideMargin * 2},
    label: data.name,
    controlName: data.name,
    placeHolder: data.placeHolder || '',
    defaultValue: '',
    validations,
    validationType,
  });

  const createDateField = (
    data: any,
    validations: any[],
    info: any,
  ): ControlsFields => ({
    ...({
      id: data.id,
      formControlType: data.inputType,
    } as any),
    type: 'date',
    labelStyle: {marginHorizontal: insideMargin * 2},
    label: data.name,
    controlName: data.name,
    placeHolder: data.placeHolder || '',
    defaultValue: '',
    validations,
    validationType: 'date',
    useMinimumTomorrowValidation: info.minimumTomorrow || false,
  });

  const createSelectField = (
    data: any,
    validations: any[],
  ): ControlsFields => ({
    ...({
      id: data.id,
      formControlType: data.inputType,
    } as any),
    type: 'select',
    labelStyle: {marginHorizontal: insideMargin * 2},
    label: data.name,
    controlName: data.name,
    placeHolder: data.placeHolder || '',
    defaultValue: '',
    validations,
    validationType: 'string',
    listItems:
      data.childrenCategories?.map((opt: any) => ({
        id: opt.id,
        name: opt.name,
      })) || [],
    listKey: 'name',
    listValue: 'name',
    useLocalSearchForDropDown: true,
    searchLabelForDropDown: 'name',
  });

  if (loading) {
    return <ActivityIndicator size="large" style={{marginTop: 40}} />;
  }
  if (error) {
    return <Text style={{color: 'red', textAlign: 'center'}}>{error}</Text>;
  }

  return (
    <View style={{flex: 1}}>
      <SearchForm
        controlsFields={controlFields}
        onSubmitPrimaryButton={onSubmit}
      />
    </View>
  );
};

export default DynamicForm;

const stylesD = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
});
