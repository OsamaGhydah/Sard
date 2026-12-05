// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef } from 'react';
import { TextInput, View } from 'react-native';
import Fonts from '@/shared/theme/typography';
import { arCultureId, CultureId } from '@/shared/config/env';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/shared/store/root';
import { applyRoles } from '@/shared/forms/store/CustomerPortalFormBuilderActions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomRowView, Checkbox } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.styles';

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
  key: any;
  formKey: any;
  Attributes: any;

}

const CheckBoxField = ({
  item,
  value,
  error,
  touched,
  setFieldValue,
  fieldName,
  formKey,
  inputRefs,
  key,
  Attributes,
}: TextInputFieldProps) => {



  const inputRef = useRef<TextInput>(null);
  const dispatch = useDispatch<AppDispatch>();

  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);


  useEffect(() => {
    if (item.roles?.length) {
      dispatch(applyRoles({
        listKey: 'key',
        formKey,
        roles: item.roles,
        triggerValue: value,
        allValues: value,
        inputRefs,
        setFieldValue,
        controlName: item.fieldName,
      }) as any);
    }

    if (item.useStateFunction) {
      item.useStateFunction(value);
    }




  }, [value])




  function onChangeFunction(value: any) {
    if (Attributes?.extraFunctions?.onChange?.[item.controlName]) {
      Attributes?.extraFunctions?.onChange?.[item.controlName](value)
    }
  }


  return (
    <View key={key} style={[styles.inputContainer, Attributes.mainContainer, item?.mainContainer]}>
      {item.label && (
        <CustomRowView>
          <TranslatedText
            AutoDirection={true}
            style={[
              styles.lable,
              CultureId === arCultureId ? {} : { fontFamily: Fonts.ternary },
              item?.labelStyle,
            ]}>
            {item?.label}
          </TranslatedText>
        </CustomRowView>
      )}

      <Checkbox
        children={item.checkboxChildren}
        key={fieldName}
        inputName={fieldName}
        title={item?.placeHolder}
        onPress={async val => {
          setFieldValue(fieldName, val);
          Attributes?.extraFunctions?.onChange?.[item.controlName] && onChangeFunction(val)
        }
        }
      />
      {error && touched && (
        <CustomRowView style={styles.alertView}>
          <TranslatedText AutoDirection={true} style={styles.alertTextForText}>
            {error}
          </TranslatedText>
        </CustomRowView>
      )}
    </View>
  );
};



export default CheckBoxField;
