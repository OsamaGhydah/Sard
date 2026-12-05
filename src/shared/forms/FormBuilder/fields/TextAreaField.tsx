// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef } from 'react';
import { TextInput, View } from 'react-native';
import Fonts from '@/shared/theme/typography';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { arCultureId, CultureId } from '@/shared/config/env';
import { applyRoles, runAllFieldDependencies } from '@/shared/forms/store/FormBuilderActions';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/shared/store/root';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { CustomRowView, CustomTextInput } from '@/shared/ui';
import { globalPlaceholderColor } from '@/shared/theme/globalStyles';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/FormBuilder/FormBuilder.styles';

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
  key: any;
  fieldKeyboardType: any;
  formKey: any;
  Attributes: any;
  setFieldTouched: any;
}

const TexAtreaField = ({
  item,
  value,
  error,
  touched,
  setFieldValue,
  fieldName,
  key,
  fieldKeyboardType,
  formKey,
  inputRefs,
  Attributes,
  setFieldTouched,

}: TextInputFieldProps) => {


  const dispatch = useDispatch<AppDispatch>();

  const inputRef = useRef<TextInput>(null);



  useEffect(() => {
    if (item.dependencies?.length) {
      dispatch(
        runAllFieldDependencies({
          dependencies: item.dependencies,
          triggerValue: value,
          allValues: value,
          formKey,
          inputRefs,
          setFieldValue,
          dependencyType: item.dependencyType
        } as any)
      );
    }
    if (item.roles?.length) {
      dispatch(applyRoles({
        listKey: 'key',
        formKey,
        roles: item.roles,
        triggerValue: value,
        allValues: value,
        inputRefs,
        setFieldValue,
        controlName: item.controlName,
      }) as any);
    }

    if (item.useStateFunction) {
      item.useStateFunction(value);
    }
  }, [value])






  function onChangeFunction(onChangeValue: any) {
    if (Attributes?.extraFunctions?.onChange?.[item.controlName]) {
      Attributes?.extraFunctions?.onChange?.[item.controlName](onChangeValue)
    }
  }


  function onBlurFunction(onBlurValue: any) {
    if (Attributes?.extraFunctions?.onBlur?.[item.controlName]) {
      Attributes?.extraFunctions?.onBlur?.[item.controlName](onBlurValue)
    }
  }



  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);



  return (
    <View key={key} style={[styles.inputContainer, Attributes.mainContainer, item?.mainContainer]}>
      {item.label && (
        <CustomRowView>
          <TranslatedText
            AutoDirection={true}
            style={[
              styles.lable,
              CultureId == arCultureId ? {} : { fontFamily: Fonts.ternary },
              item?.labelStyle,
            ]}>
            {item?.label}
          </TranslatedText>
        </CustomRowView>
      )}
      <CustomTextInput
        placeholderTextColor={globalPlaceholderColor}
        inputContainerStyle={[
          item.disabled
            ? styles.disabledNoteInput
            : [styles.noteInputContainer, item.inputContainerForText],
        ]}
        style={[[styles.noteInput],]}
        onChangeText={(val: any) => {
          setFieldValue(fieldName, val);
          setTimeout(() => {
            setFieldTouched(fieldName, true, true);
          }, 0);
          Attributes?.extraFunctions?.onChange?.[item.controlName] && onChangeFunction(val)
        }}
        value={value}
        keyboardType={fieldKeyboardType}
        key={fieldName}
        editable={item.disabled ? false : true}
        placeholder={translateKey(item.placeHolder)}
        multiline={true}
        onBlur={() => {
          setFieldTouched(fieldName, true)
          Attributes?.extraFunctions?.onBlur?.[item.controlName] && onBlurFunction(value)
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



export default TexAtreaField;
