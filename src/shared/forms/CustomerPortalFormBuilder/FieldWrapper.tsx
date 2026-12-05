import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import TextInputField from '@/shared/forms/CustomerPortalFormBuilder/fields/TextInputField';
import DropDownField from '@/shared/forms/CustomerPortalFormBuilder/fields/DropDownField';
import React from 'react';
import { updateFieldValue } from '@/shared/forms/store/CustomerPortalFormBuilderActions';
import DateField from '@/shared/forms/CustomerPortalFormBuilder/fields/DateField';
import PhoneNumberField from '@/shared/forms/CustomerPortalFormBuilder/fields/PhoneNumberField';
import CheckBox from '@/shared/forms/CustomerPortalFormBuilder/fields/CheckBoxField';
import RadioField from '@/shared/forms/CustomerPortalFormBuilder/fields/RadioField';
import NoteField from '@/shared/forms/CustomerPortalFormBuilder/fields/TextAreaField';
import LabelField from '@/shared/forms/CustomerPortalFormBuilder/fields/LabelField';
import TexAtreaField from '@/shared/forms/CustomerPortalFormBuilder/fields/TextAreaField';
import ButtonField from '@/shared/forms/CustomerPortalFormBuilder/fields/ButtonField';
import LinkButtonField from '@/shared/forms/CustomerPortalFormBuilder/fields/LinkButtonField';
import DataTableField from '@/shared/forms/CustomerPortalFormBuilder/fields/DataTableField';
import PasswordInputField from '@/shared/forms/CustomerPortalFormBuilder/fields/PasswordInputField';
import OCRField from '@/shared/forms/CustomerPortalFormBuilder/fields/OCRField';
import { View } from 'react-native';
import DownloadField from '@/shared/forms/CustomerPortalFormBuilder/fields/DownloadField';
import FileUploadField from '@/shared/forms/CustomerPortalFormBuilder/fields/FileUploadField';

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
  //   return state.CustomerPortalFormBuilder[formKey]?.fields?.[fieldName];
  // });



  const fieldState = useSelector(
    (state: SystemReducerStatesType) =>
      state.CustomerPortalFormBuilder[formKey]?.fields?.[fieldName],
    shallowEqual
  );


  const dispatch = useDispatch();

  const onChangeFromWrapper = (controlName: any, value: any) => {
    restProps.setFieldValue(controlName, value);
    dispatch(updateFieldValue(formKey, controlName, value));
  };


  const Component = fieldTypesMap[type] || TextInputField;


  return (
    <View style={(!fieldState?.visible) ? { display: 'none' } : undefined}>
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
