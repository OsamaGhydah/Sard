import PhoneNumberInput from '@/shared/components/PhoneNumberInput/PhoneNumberInput';
import { globalPlaceholderColor } from '@/shared/theme/globalStyles';
import React, { useRef } from 'react';
import { TextInput } from 'react-native';

interface TextInputFieldProps {
  item: any;
  value: string;
  error: string;
  touched: boolean;
  setFieldValue: (field: string, value: any) => void;
  fieldName: string;
  cultureId: number;
  refSetter: any;
  inputRefs?: React.MutableRefObject<{ [key: string]: any }>;
  event: any;
  fieldState: any;
  setPhoneLength: any
  key: any
  Attributes: any
  formKey: any

}

const PhoneNumberField = ({
  item,
  value,
  error,
  touched,
  setFieldValue,
  fieldName,
  inputRefs,
  formKey,
  setPhoneLength,
  key,
  Attributes
}: TextInputFieldProps) => {



  const inputRef = useRef<TextInput>(null);

  return (
    (
      <PhoneNumberInput
        item={item}
        index={fieldName}
        Attributes={Attributes}
        fieldName={fieldName}
        errors={error}
        b={value}
        setFieldValue={setFieldValue}
        touched={touched}
        setPhoneLength={setPhoneLength}
        staticCountry={item.staticCountry}
        key={key} // or key={index}
        defaultCountryCode={item?.defaultCountryCode}
        hiddenField={item?.hiddenField}
        inputRefs={inputRefs}
        formKey={formKey}
        placeholderTextColor={globalPlaceholderColor}
      />
    )
  )
};



export default PhoneNumberField;
