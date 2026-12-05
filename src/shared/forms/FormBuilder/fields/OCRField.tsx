// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';
import Fonts from '@/shared/theme/typography';
import { applyRoles, runAllFieldDependencies } from '@/shared/forms/store/FormBuilderActions';
import { useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { AppDispatch } from '@/shared/store/root';
import { CustomRowView, CustomTextInput, IconButton } from '@/shared/ui';
import { useApiParams } from '@/shared/hooks/useApiParams';
import { globalIconColor, globalPlaceholderColor, iconSize, insideMargin } from '@/shared/theme/globalStyles';
import { Icons } from '@/assets/SVGs/IconMapper';
import useRTLDirection from '@/shared/hooks/useRTL';
import OCR from '@/shared/components/OCR/OCR';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/FormBuilder/FormBuilder.styles';
import { devLog } from '@/shared/utils/logger';

interface OCRFieldProps {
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

const OCRField = ({
  item,
  value,
  error,
  touched,
  setFieldValue,
  fieldName,
  cultureId,
  refSetter,
  inputRefs,
  fieldState,
  key,
  formKey,
  setFieldTouched,
  Attributes
}: OCRFieldProps) => {



  const inputRef = useRef<TextInput>(null);
  const dispatch = useDispatch<AppDispatch>();

  const cachedApiResults: any = useSelector(
    (state: SystemReducerStatesType) => state.ApiInvokerController.CachedApiResults,
  );


  const forceFetchList: any = useSelector(
    (state: SystemReducerStatesType) => state.ApiInvokerController.ForceFetchList,
  );

  const rawParams = useApiParams(item.apiParams);
  const apiParams = useMemo(() => rawParams, [JSON.stringify(rawParams)]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFieldTouched(fieldName, true)
  }, []);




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
  }, [value])



  function onPressIconFunction() {
    setShowPopUp(true)
    if (Attributes?.extraFunctions?.iconFunction?.[item.controlName]) {
      Attributes?.extraFunctions?.iconFunction?.[item.controlName]()
    }
  }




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

  const IconComp = Icons.CameraIcon;
  const [showPopUp, setShowPopUp] = useState<boolean>(false);
  const layoutDirection = useRTLDirection();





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
              cultureId === 1 ? {} : { fontFamily: Fonts.ternary },
              item?.labelStyle,
            ]}>
            {item?.label}
          </TranslatedText>
        </CustomRowView>
      )}

      {item.isLoading || loading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={globalIconColor} />
        </View>
      ) :
        <>

          <OCR
            showPopUp={showPopUp}
            setShowPopUp={setShowPopUp}
            item={item}
            setFieldValue={setFieldValue} />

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
              fieldState.disabled
                ? styles.disabledContainerInputForText
                : styles.inputContainerForText,
              !fieldState.disabled
                ? item.disabledContainerInput
                : item.inputContainer,
              styles.OCRInput,
              layoutDirection ? { paddingRight: insideMargin } : { paddingLeft: insideMargin }

            ]}
            placeholderTextColor={globalPlaceholderColor}
            style={[
              fieldState.disabled ? styles.disabledInputForText : styles.inputForText,
            ]}
            onChangeText={(val: any) => {
              setFieldValue(fieldName, val);
              setTimeout(() => {
                setFieldTouched(fieldName, true, true);
              }, 0);
              Attributes?.extraFunctions?.onChange?.[item.controlName] && onChangeFunction(val)

            }}
            value={value}
            keyboardType={item.keyboardType || 'default'}
            key={fieldName}
            editable={!fieldState.disabled}
            placeholder={item.placeHolder}
            secureTextEntry={item.secureTextEntry}
            onBlur={(val: any) => {
              setFieldTouched(fieldName, true)
              Attributes?.extraFunctions?.onBlur?.[item.controlName] && onBlurFunction(value)
            }}
            inputMode={item.inputMode || 'text'}

            children={
              <IconButton
                onPress={onPressIconFunction}
                disabled={item.iconDisabled || fieldState.disabled}
                style={
                  [fieldState.disabled
                    ? styles.disabledInputIconForText
                    : styles.inputIconForText,
                  styles.OCRIconButton,
                  layoutDirection ? styles.borderLeft : styles.borderRight
                  ]
                }
                name={
                  <IconComp
                    size={iconSize}
                    color={Colors.white}
                  />
                }
              />
            }
          />

        </>
      }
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



export default OCRField;
