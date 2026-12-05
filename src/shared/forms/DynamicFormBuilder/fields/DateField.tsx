// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef } from 'react';
import { TextInput, View } from 'react-native';
import Fonts from '@/shared/theme/typography';
import { arCultureId, CultureId } from '@/shared/config/env';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/shared/store/root';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { FieldLabel } from '@/shared/forms/DynamicFormBuilder/fields/FieldLabel';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { CustomRowView, DateTextInput } from '@/shared/ui';
import {
  globalIconColor,
  globalPlaceholderColor,
  iconSize,
} from '@/shared/theme/globalStyles';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.styles';
import { applyDependencies } from '@/shared/forms/store/DynamicFormBuilderActions';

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
  disabled?: boolean;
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
  setFieldTouched,
  fieldState,
  disabled,
}: TextInputFieldProps) => {
  const inputRef = useRef<TextInput>(null);
  const dispatch = useDispatch<AppDispatch>();

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const isDisabled = disabled ?? fieldState?.disabled ?? item?.disabled;

  useEffect(() => {
    if (item.dependencies?.length) {
      dispatch(
        applyDependencies({
          listKey: item.listKey,
          dependencies: item.dependencies,
          triggerValue: value,
          allValues: value,
          formKey,
          inputRefs,
          setFieldValue,
          dependencyType: item.dependencyType,
          Attributes,
        } as any),
      );
    }
  }, [value]);

  function onChangeFunction(value: any) {
    if (Attributes?.extraFunctions?.onChange?.[item.controlName]) {
      Attributes?.extraFunctions?.onChange?.[item.controlName](value);
    }
  }

  return (
    <View
      key={fieldName}
      style={[
        styles.inputContainer,
        Attributes.mainContainer,
        item?.mainContainer,
      ]}
    >
      {item.label && (
        <CustomRowView>
          <FieldLabel
            AutoDirection={true}
            style={[
              styles.lable,
              CultureId === arCultureId ? {} : { fontFamily: Fonts.ternary },
              item?.labelStyle,
            ]}
            label={item.label}
          />
        </CustomRowView>
      )}
      <DateTextInput
        placeholderTextColor={globalPlaceholderColor}
        placeHolder={translateKey(item.placeHolder)}
        iconColor={item.iconColor ? item.iconColor : globalIconColor}
        buttnContainerStyles={
          isDisabled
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
          Attributes?.extraFunctions?.onChange?.[item.controlName] &&
            onChangeFunction(date);
        }}
        disabled={isDisabled}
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
