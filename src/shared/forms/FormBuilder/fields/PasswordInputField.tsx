// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';
import Fonts from '@/shared/theme/typography';
import {
  applyRoles,
  runAllFieldDependencies,
} from '@/shared/forms/store/FormBuilderActions';
import { useDispatch, useSelector } from 'react-redux';
import { apiMethods } from '@/shared/api/apiInvokerController';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { initApiMethods } from '@/shared/store/actions/ApiInvokerControllerActions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { AppDispatch } from '@/shared/store/root';
import { CustomRowView, CustomTextInput, IconButton } from '@/shared/ui';
import { useApiParams } from '@/shared/hooks/useApiParams';
import {
  globalIconColor,
  globalPlaceholderColor,
  iconSize,
} from '@/shared/theme/globalStyles';
import { Icons } from '@/assets/SVGs/IconMapper';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/FormBuilder/FormBuilder.styles';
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

  const cachedApiResults: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.ApiInvokerController.CachedApiResults,
  );

  const forceFetchList: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.ApiInvokerController.ForceFetchList,
  );

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const rawParams = useApiParams(item.apiParams);
  const apiParams = useMemo(() => rawParams, [JSON.stringify(rawParams)]);

  const [loading, setLoading] = useState(false);
  const [firstLoade, setfirstLoade] = useState(true);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoading(true);
        if (item.sourceType === 'api') {
          const apiFunc = apiMethods[item.dataSource];
          if (!apiFunc) throw new Error('API method not found!');

          let fetchedItems;
          const currentDataSource = item.dataSource;
          const cachedData = cachedApiResults[currentDataSource];
          const isAlwaysFetch = forceFetchList.includes(currentDataSource);

          if (isAlwaysFetch) {
            fetchedItems = await apiFunc(apiParams);
          } else if (cachedData) {
            fetchedItems = cachedData;
          } else {
            fetchedItems = await apiFunc(apiParams);
            dispatch(
              initApiMethods({
                dataSource: currentDataSource,
                value: fetchedItems,
              }),
            );
          }
          setFieldValue(fieldName, fetchedItems);
          // dispatch(updateInitFieldsValue(
          //   formKey,
          //   fieldName,
          //   fetchedItems,
          //   firstLoade
          // ))
        } else {
          setFieldValue(fieldName, value);
        }
      } catch (e) {
        devLog('Dropdown load error', e);
        setFieldValue(fieldName, value);
      } finally {
        setLoading(false);
        setfirstLoade(false);
      }
    };

    loadOptions();
  }, [item.sourceType, item.dataSource, apiParams]);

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
          dependencyType: item.dependencyType,
        } as any),
      );
    }
    if (item.roles?.length) {
      dispatch(
        applyRoles({
          listKey: 'key',
          formKey,
          roles: item.roles,
          triggerValue: value,
          allValues: value,
          inputRefs,
          setFieldValue,
          controlName: item.controlName,
        }) as any,
      );
    }
  }, [value]);

  function onPressIconFunction() {
    togglePassword();
    if (Attributes?.extraFunctions?.iconFunction?.[item.controlName]) {
      Attributes?.extraFunctions?.iconFunction?.[item.controlName]();
    }
  }

  function onChangeFunction(onChangeValue: any) {
    // debugger;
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
          <TranslatedText
            AutoDirection={true}
            style={[
              styles.lable,
              { flex: 1 },
              cultureId === 1 ? {} : { fontFamily: Fonts.ternary },
              item?.labelStyle,
            ]}
          >
            {item?.label}
          </TranslatedText>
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
