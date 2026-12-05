// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import Fonts from '@/shared/theme/typography';
import { useDispatch } from 'react-redux';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { FieldLabel } from '@/shared/forms/DynamicFormBuilder/fields/FieldLabel';
import { AppDispatch } from '@/shared/store/root';
import { CustomRowView, CustomTextInput, IconButton } from '@/shared/ui';
import {
  globalIconColor,
  globalPlaceholderColor,
  iconSize,
} from '@/shared/theme/globalStyles';
import { Icons } from '@/assets/SVGs/IconMapper';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.styles';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { applyDependencies } from '@/shared/forms/store/DynamicFormBuilderActions';
import { devLog } from '@/shared/utils/logger';

// Converts Arabic-Indic (٠-٩) and Persian (۰-۹) digits to ASCII (0-9).
// Used on numeric fields so values reaching the backend are always ASCII digits,
// regardless of the device keyboard language.
const normalizeDigits = (input: string) =>
  input
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0));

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
  setFieldTouched: any;
  Attributes: any;
}

const TextInputField = ({
  item,
  value,
  error,
  touched,
  setFieldValue,
  fieldName,
  cultureId,
  refSetter,
  inputRefs,
  event,
  fieldState,
  key,
  formKey,
  setFieldTouched,
  Attributes,
}: TextInputFieldProps) => {
  const inputRef = useRef<TextInput>(null);
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);

  const prefix = item.prefix != null && item.prefix !== '' ? item.prefix : null;

  // Normalize digits on every field (including passwords), so embedded Arabic/Persian
  // digits (e.g. "P٢٣١") never reach the backend. Letters and other characters are left
  // untouched. Applied centrally here so register/login normalize consistently.
  const shouldNormalizeDigits = true;

  const displayValue =
    prefix &&
    value != null &&
    typeof value === 'string' &&
    value.startsWith(prefix)
      ? value.slice(prefix.length)
      : (value ?? '');

  useEffect(() => {
    if (
      prefix &&
      value != null &&
      value !== '' &&
      typeof value === 'string' &&
      !value.startsWith(prefix)
    ) {
      setFieldValue(fieldName, prefix + value);
    }
  }, [prefix, fieldName, setFieldValue, value]);

  useEffect(() => {
    if (item.dependencies?.length) {
      devLog(item.dependencies,'ahmadtaha test 44 #@@#####@@@@###');
      
      dispatch(
        applyDependencies({
          listKey: item.listKey,
          dependencies: item.dependencies,
          triggerValue: value,
          formKey,
          inputRefs,
          setFieldValue,
          dependencyType: item.dependencyType,
          Attributes
        } as any)
      );
    }
  }, [value]);



  function onPressIconFunction() {
    if (Attributes?.extraFunctions?.iconFunction?.[item.controlName]) {
      Attributes?.extraFunctions?.iconFunction?.[item.controlName]();
    }
  }

  function onChangeFunction(onChangeValue: any) {
    if (Attributes?.extraFunctions?.onChange?.[item.controlName]) {
      Attributes?.extraFunctions?.onChange?.[item.controlName](onChangeValue);
    }
  }

  function onBlurFunction(onBlurValue: any) {
    if (Attributes?.extraFunctions?.onBlur?.[item.controlName]) {
      Attributes?.extraFunctions?.onBlur?.[item.controlName](onBlurValue);
    }
  }

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const IconComp = Icons[item.icon as keyof typeof Icons];

  return (
    <View
      key={key}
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
              cultureId === 1 ? {} : { fontFamily: Fonts.ternary },
              item?.labelStyle,
            ]}
            label={item.label}
          />
        </CustomRowView>
      )}

      {item.isLoading || loading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={globalIconColor} />
        </View>
      ) : item.prefix != null && item.prefix !== '' ? (
        <View
          style={[
            fieldState?.disabled
              ? styles.prefixInputRowDisabled
              : styles.prefixInputRow,
            !fieldState?.disabled
              ? item.disabledContainerInput
              : item.inputContainer,
          ]}
        >
          <View style={styles.prefixBlock}>
            <Text
              style={[
                fieldState?.disabled
                  ? styles.prefixBlockTextDisabled
                  : styles.prefixBlockText,
                { flexShrink: 0 },
              ]}
            >
              {item.prefix}
            </Text>
          </View>
          <CustomTextInput
            onLayout={() => {
              if (refSetter && inputRef.current) {
                refSetter(inputRef.current);
              } else {
                devLog('inputRef not ready onLayout');
              }
            }}
            ref={inputRef}
            inputContainerStyle={[
              fieldState?.disabled
                ? styles.disabledContainerInputForText
                : styles.inputContainerForText,
              styles.inputWithPrefix,
              !fieldState?.disabled
                ? item.disabledContainerInput
                : item.inputContainer,
            ]}
            placeholderTextColor={globalPlaceholderColor}
            style={[
              fieldState?.disabled
                ? styles.disabledInputForText
                : styles.inputForText,
            ]}
            onChangeText={(rawVal: any) => {
              const val = shouldNormalizeDigits ? normalizeDigits(rawVal) : rawVal;
              const nextValue = val === '' ? '' : prefix ? prefix + val : val;
              setFieldValue(fieldName, nextValue);
              setTimeout(() => {
                setFieldTouched(fieldName, true, true);
              }, 0);
              Attributes?.extraFunctions?.onChange?.[item.controlName] &&
                onChangeFunction(nextValue);
            }}
            value={displayValue}
            keyboardType={item.keyboardType || 'default'}
            key={fieldName}
            editable={!fieldState?.disabled}
            placeholder={translateKey(item.placeHolder)}
            maxLength={item.maxLength}
            secureTextEntry={item.secureTextEntry}
            onBlur={() => {
              setFieldTouched(fieldName, true);
              Attributes?.extraFunctions?.onBlur?.[item.controlName] &&
                onBlurFunction(prefix ? prefix + displayValue : value);
            }}
            children={
              item.icon &&
              IconComp && (
                <IconButton
                  onPress={onPressIconFunction}
                  disabled={item.iconDisabled || fieldState?.disabled}
                  style={[
                    fieldState?.disabled
                      ? styles.disabledInputIconForText
                      : styles.inputIconForText,
                  ]}
                  name={(() => (
                    <IconComp
                      size={item.iconSize || iconSize}
                      color={
                        item.iconColor ?? globalIconColor ?? Colors.secondary
                      }
                    />
                  ))()}
                />
              )
            }
          />
        </View>
      ) : (
        <CustomTextInput
          onLayout={() => {
            if (refSetter && inputRef.current) {
              refSetter(inputRef.current);
            } else {
              devLog('inputRef not ready in onLayout ❌');
            }
          }}
          ref={inputRef}
          inputContainerStyle={[
            fieldState?.disabled
              ? styles.disabledContainerInputForText
              : styles.inputContainerForText,
            !fieldState?.disabled
              ? item.disabledContainerInput
              : item.inputContainer,
          ]}
          placeholderTextColor={globalPlaceholderColor}
          style={[
            fieldState?.disabled
              ? styles.disabledInputForText
              : styles.inputForText,
          ]}
          onChangeText={(rawVal: any) => {
            const val = shouldNormalizeDigits ? normalizeDigits(rawVal) : rawVal;
            const nextValue = val === '' ? '' : val;
            setFieldValue(fieldName, nextValue);
            setTimeout(() => {
              setFieldTouched(fieldName, true, true);
            }, 0);
            Attributes?.extraFunctions?.onChange?.[item.controlName] &&
              onChangeFunction(nextValue);
          }}
          value={value}
          keyboardType={item.keyboardType || 'default'}
          key={fieldName}
          editable={!fieldState?.disabled}
          placeholder={translateKey(item.placeHolder)}
          maxLength={item.maxLength}
          secureTextEntry={item.secureTextEntry}
          onBlur={() => {
            setFieldTouched(fieldName, true);
            Attributes?.extraFunctions?.onBlur?.[item.controlName] &&
              onBlurFunction(value);
          }}
          children={
            item.icon &&
            IconComp && (
              <IconButton
                onPress={onPressIconFunction}
                disabled={item.iconDisabled || fieldState?.disabled}
                style={[
                  fieldState?.disabled
                    ? styles.disabledInputIconForText
                    : styles.inputIconForText,
                ]}
                name={(() => (
                  <IconComp
                    size={item.iconSize || iconSize}
                    color={
                      item.iconColor ?? globalIconColor ?? Colors.secondary
                    }
                  />
                ))()}
              />
            )
          }
        />
      )}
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

export default TextInputField;
