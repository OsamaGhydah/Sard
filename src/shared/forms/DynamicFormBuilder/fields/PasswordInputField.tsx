// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';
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
import { devLog } from '@/shared/utils/logger';

interface PasswordInputFieldProps {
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

const PasswordInputField = ({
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
}: PasswordInputFieldProps) => {
  const inputRef = useRef<TextInput>(null);
  const dispatch = useDispatch<AppDispatch>();
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {}, [value]);

  function onPressIconFunction() {
    togglePassword();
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

  const [showPassword, setShowPassword] = useState(true);

  const togglePassword = () => {
    setShowPassword(prev => !prev);
  };

  const IconComp = showPassword ? Icons.BrandLockOpenIcon : Icons.BrandLockIcon;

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
          onChangeText={(val: any) => {
            setFieldValue(fieldName, val);
            setTimeout(() => {
              setFieldTouched(fieldName, true, true);
            }, 0);
            Attributes?.extraFunctions?.onChange?.[item.controlName] &&
              onChangeFunction(val);
          }}
          value={value}
          keyboardType={item.keyboardType || 'default'}
          key={fieldName}
          editable={!fieldState?.disabled}
          placeholder={translateKey(item.placeHolder)}
          secureTextEntry={showPassword}
          onBlur={(val: any) => {
            setFieldTouched(fieldName, true);
            Attributes?.extraFunctions?.onBlur?.[item.controlName] &&
              onBlurFunction(value);
          }}
          inputMode={item.inputMode || 'text'}
          children={
            <IconButton
              onPress={onPressIconFunction}
              disabled={item.iconDisabled || fieldState?.disabled}
              style={[
                fieldState?.disabled
                  ? styles.disabledInputIconForText
                  : styles.inputIconForText,
              ]}
              name={(() => {
                return (
                  <IconComp
                    size={item.iconSize || iconSize}
                    color={
                      item.iconColor ?? globalIconColor ?? Colors.secondary
                    }
                  />
                );
              })()}
            />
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

export default PasswordInputField;
