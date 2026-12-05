// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef } from 'react';
import { TextInput, View } from 'react-native';
import Fonts from '@/shared/theme/typography';
import { arCultureId, CultureId } from '@/shared/config/env';
import { applyRoles, runAllFieldDependencies } from '@/shared/forms/store/FormBuilderActions';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/shared/store/root';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomRowView, DateTextInput } from '@/shared/ui';
import { globalIconColor, globalPlaceholderColor, iconSize } from '@/shared/theme/globalStyles';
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
  fieldState: any;
  formKey: any;
  Attributes: any;
  setFieldTouched: any;

}

const DateField = ({
  item,
  value,
  error,
  touched,
  setFieldValue,
  fieldName,
  inputRefs,
  formKey,
  Attributes,
  setFieldTouched
}: TextInputFieldProps) => {



  const inputRef = useRef<TextInput>(null);
  const dispatch = useDispatch<AppDispatch>();



  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);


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




  function onChangeFunction(value: any) {
    if (Attributes?.extraFunctions?.onChange?.[item.controlName]) {
      Attributes?.extraFunctions?.onChange?.[item.controlName](value)
    }
  }



  return (
    <View key={fieldName} style={[styles.inputContainer, Attributes.mainContainer, item?.mainContainer]}>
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
      <DateTextInput
        placeholderTextColor={globalPlaceholderColor}
        placeHolder={item.placeHolder}
        iconColor={item.iconColor ? item.iconColor : globalIconColor}
        buttnContainerStyles={
          item.disabled
            ? [
              styles.disabledContainerInputForText,
              item.disabledContainerInputForText,
            ]
            : item.dateContainerStyles
        }
        mode={item.modeForDate}
        textColor={item.textColorForDate}
        formValues={value}
        inputName={fieldName}
        onConfirm={async (date: any) => {
          setFieldValue(fieldName, date);
          setTimeout(() => {
            setFieldTouched(fieldName, true, true);
          }, 0);
          Attributes?.extraFunctions?.onChange?.[item.controlName] && onChangeFunction(date)
        }}
        disabled={item.disabled}
        icon={item.icon}
        iconSize={item.iconSize ? item.iconSize : iconSize}
        maximumDate={item.maximumDate}
        minimumDate={item.minimumDate}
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



export default DateField;
