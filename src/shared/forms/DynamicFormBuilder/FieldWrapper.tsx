import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import TextInputField from '@/shared/forms/DynamicFormBuilder/fields/TextInputField';
import DropDownField from '@/shared/forms/DynamicFormBuilder/fields/DropDownField';
import React from 'react';
import { updateFieldValue } from '@/shared/forms/store/FormBuilderActions';
import DateField from '@/shared/forms/DynamicFormBuilder/fields/DateField';
import CheckBox from '@/shared/forms/DynamicFormBuilder/fields/CheckBoxField';
import RadioField from '@/shared/forms/DynamicFormBuilder/fields/RadioField';
import FileUploadField from '@/shared/forms/DynamicFormBuilder/fields/FileUploadField';
import PasswordInputField from '@/shared/forms/DynamicFormBuilder/fields/PasswordInputField';
import { View } from 'react-native';
import { visibilityType } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilderEnum';
import PhoneNumberField from '@/shared/forms/DynamicFormBuilder/fields/PhoneNumberField';
import ComponentField from '@/shared/forms/DynamicFormBuilder/fields/ComponentField';
import TextArryaField from '@/shared/forms/DynamicFormBuilder/fields/TextArrayField';

const fieldTypesMap: Record<string, React.ComponentType<any>> = {
  text: TextInputField,
  input: TextInputField,
  password: PasswordInputField,
  select: DropDownField,
  date: DateField,
  checkBox: CheckBox,
  radio: RadioField,
  textArrya: TextArryaField,
  FileUpload: FileUploadField,
  phoneNumber: PhoneNumberField,
  component: ComponentField,
};

type FieldWrapperProps = {
  type: string;
  fieldName: string;
  formKey: string | number;
  [key: string]: any;
};

const FieldWrapper: React.FC<FieldWrapperProps> = ({
  type,
  fieldName,
  formKey,
  setTouched,
  ...restProps }) => {
  // const fieldState = useSelector((state: SystemReducerStatesType) => {
  //   return state.FormBuilder[formKey]?.fields?.[fieldName];
  // });



  const fieldState = useSelector(
    (state: SystemReducerStatesType) =>
      state.FormBuilder[formKey]?.fields?.[fieldName],
    shallowEqual
  );


  const dispatch = useDispatch();

  const onChangeFromWrapper = (controlName: any, value: any, upDateValidation?: any) => {
    restProps.setFieldValue(controlName, value, upDateValidation);
    dispatch(updateFieldValue(formKey, controlName, value));
  };


  const Component = fieldTypesMap[type] || TextInputField;



  return (
    <View style={(!fieldState?.visible || fieldState?.field?.visibilityType === visibilityType.web) ? { display: 'none' } : undefined}>
      <Component
        {...restProps}
        fieldName={fieldName}
        fieldState={fieldState}
        disabled={fieldState?.disabled}
        formKey={formKey}
        setFieldValue={onChangeFromWrapper}
        setTouched={setTouched}
      />
    </View>
  );
};

export default FieldWrapper;
