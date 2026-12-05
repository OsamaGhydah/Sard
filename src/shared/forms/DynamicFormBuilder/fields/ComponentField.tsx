// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef } from 'react';
import { TextInput, View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/shared/store/root';
import { CustomRowView } from '@/shared/ui';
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
  key: any;
  fieldKeyboardType: any;
  formKey: any;
  Attributes: any;
  setFieldTouched: any;
}

const ComponentField = ({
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
  const isFirstLoad = useRef(true);

  useEffect(() => {
    const onChangeHandler =
      Attributes?.extraFunctions?.onChange?.[item.controlName];

    if (onChangeHandler) {
      onChangeHandler(value);
    }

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
          Attributes: { ...Attributes, firstLoade: isFirstLoad.current },
        } as any),
      );
    }

    // 👇 بعد أول تنفيذ
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
    }
  }, [value]);

  useEffect(() => {
    const onBlurHandler =
      Attributes?.extraFunctions?.onBlur?.[item.controlName];

    if (touched && onBlurHandler) {
      onBlurHandler(value);
    }
  }, [touched]);

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const extraConfig = Attributes?.extraComponent?.[item.controlName];

  const ExtraComponent = extraConfig?.component;
  const extraProps = extraConfig?.props || {};

  return (
    <View
      key={key}
      style={[
        styles.inputContainer,
        Attributes.mainContainer,
        item?.mainContainer,
      ]}
    >
      {ExtraComponent && (
        <ExtraComponent
          {...extraProps}
          value={value}
          item={item}
          fieldName={fieldName}
          setFieldValue={setFieldValue}
          formKey={formKey}
          Attributes={Attributes}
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

export default ComponentField;
