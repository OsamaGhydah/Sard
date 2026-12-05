import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import TextInputField from '@/shared/forms/FormBuilder/fields/TextInputField';
import DropDownField from '@/shared/forms/FormBuilder/fields/DropDownField';
import React from 'react';
import { updateFieldValue } from '@/shared/forms/store/FormBuilderActions';
import DateField from '@/shared/forms/FormBuilder/fields/DateField';
import PhoneNumberField from '@/shared/forms/FormBuilder/fields/PhoneNumberField';
import CheckBox from '@/shared/forms/FormBuilder/fields/CheckBoxField';
import RadioField from '@/shared/forms/FormBuilder/fields/RadioField';
import NoteField from '@/shared/forms/FormBuilder/fields/TextAreaField';
import LabelField from '@/shared/forms/FormBuilder/fields/LabelField';
import TexAtreaField from '@/shared/forms/FormBuilder/fields/TextAreaField';
import ButtonField from '@/shared/forms/FormBuilder/fields/ButtonField';
import LinkButtonField from '@/shared/forms/FormBuilder/fields/LinkButtonField';
import DataTableField from '@/shared/forms/FormBuilder/fields/DataTableField';
import FileUploadField from '@/shared/forms/FormBuilder/fields/FileUploadField';
import PasswordInputField from '@/shared/forms/FormBuilder/fields/PasswordInputField';
import OCRField from '@/shared/forms/FormBuilder/fields/OCRField';
import { View } from 'react-native';
import DownloadField from '@/shared/forms/FormBuilder/fields/DownloadField';
import { visibilityType } from '@/shared/forms/FormBuilder/FormFieldEnum';

const fieldTypesMap: Record<string, React.ComponentType<any>> = {
  text: TextInputField,
  input: TextInputField,
  password: PasswordInputField,
  select: DropDownField,
  date: DateField,
  phoneNumber: PhoneNumberField,
  checkBox: CheckBox,
  radio: RadioField,
  note: NoteField,
  label: LabelField,
  texAtrea: TexAtreaField,
  button: ButtonField,
  linkButton: LinkButtonField,
  DataTable: DataTableField,
  FileUpload: FileUploadField,
  OCR: OCRField,
  Download: DownloadField,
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

  const onChangeFromWrapper = (controlName: any, value: any) => {
    restProps.setFieldValue(controlName, value);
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
