import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, TouchableOpacity, Image, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import styles from '@/shared/components/PhoneNumberInput/PhoneNumberInput.styles';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import { textSize } from '@/shared/theme/globalStyles';
import SearchIcon from '@/assets/SVGs/SearchIcon';
import { BaseUrlSecondary } from '@/shared/config/env';
import useRTLDirection from '@/shared/hooks/useRTL';
import { Colors } from '@/shared/theme/colors';
import { useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { applyDependencies, applyRoles } from '@/shared/forms/store/FormBuilderActions';
import { AppDispatch } from '@/shared/store/root';
import { getCountriesForPhoneNumber } from '@/shared/api/apiInvokerController';
import HalfScreenModal from '@/shared/components/HalfScreenModal/HalfScreenModal';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { CustomRowView, CustomText, DropDown, CustomTextInput } from '@/shared/ui';
import { devLog } from '@/shared/utils/logger';

export type PropsType = {
  item: any;
  index: any;
  Attributes: any;
  fieldName: any;
  errors: any;
  b: any;
  setFieldValue: any;
  touched: any;
  setPhoneLength: any;
  staticCountry?: boolean;
  defaultCountryCode?: string;
  hiddenField?: boolean;
  formKey?: any;
  inputRefs?: any
  placeholderTextColor?: any
};

const normalizeText = (text: any) => text?.toLowerCase().trim() || '';

export default function PhoneNumberInput(props: PropsType) {
  // States for modal, selected value, and search text
  const [tempLength, setTempLength] = useState(0);
  const [showHalfScreenModal, setShowHalfScreenModal] = useState(false);
  const [value, setValue] = useState<any>(null); // Selected country
  const [textInputValue, setTextInputValue] = useState('');
  const [CountrieKey, setCountrieKey] = useState<any>('');
  // const [phoneLength, setPhoneLength] = useState(12);
  const [mobilePrefix, setMobilePrefix] = useState('');
  const [select, setSelect] = useState<any>([]);

  const dispatch = useDispatch<AppDispatch>();


  const [defaultCode, setDefaultCode] = useState<any>(props.defaultCountryCode ? props.defaultCountryCode : props.item?.defaultValue?.code); // Default country code
  const [defaultValue, setDefaultValue] = useState<any>(props.item?.defaultValue?.value); // Selected country


  const fieldsUIState = useSelector(
    (state: SystemReducerStatesType) => state.FormBuilder[props.formKey]?.fields
  );

  // Fetch countries once on mount
  useEffect(() => {
    getCountriesFunction();
    return () => { };
  }, [props.item.defaultValue.code]);




  function usePrevious<T>(value: T): T | undefined {
    const ref = useRef<T | undefined>(undefined); // <-- هنا التعديل
    useEffect(() => {
      ref.current = value;
    }, [value]);
    return ref.current;
  }


  const prevPhoneValue = usePrevious(props.b.phoneValue);
  const prevValue = usePrevious(mobilePrefix);

  useEffect(() => {
    const phoneChanged = props.b.phoneValue !== prevPhoneValue;
    const valueChanged = mobilePrefix === prevValue;
    if (phoneChanged && valueChanged) {
      handlePhoneCountrySelection(null, select);
    }
  }, [props.b.phoneValue]);



  async function handlePhoneCountrySelection(data: any, countries: any[] = []) {
    if (!data) {
      const defaultCountry = props.b?.code?.toUpperCase() || 'JO';
      const countriesData = countries?.length ? countries : select;
      data = countriesData?.find(
        (el: any) => el?.code?.toUpperCase() === defaultCountry,
      );
    }

    if (!data) return;

    let phoneCode = data?.dial_code?.replace('+', '') || '';
    const phoneValueRaw = props.b?.phoneValue || '';

    const firstThreeDigits = phoneValueRaw.slice(0, phoneCode.length);
    const restOfNumber = phoneValueRaw.slice(phoneCode.length);

    if (phoneCode && firstThreeDigits && phoneValueRaw) {
      setDefaultValue(restOfNumber);
    } else if (!phoneCode && firstThreeDigits && phoneValueRaw) {
      const countriesData = countries?.length ? countries : select;
      data = countriesData?.find(
        (el: any) => firstThreeDigits === el?.key?.replace('+', ''),
      );
      phoneCode = data?.dial_code?.replace('+', '') || '';
      setDefaultValue(restOfNumber);
    }

    setCountrieKey(phoneCode);
    const lengthNumber = data?.number_of_digits;
    const finalPhoneValue = (data?.key + restOfNumber).replace(/\+/g, '');

    props.setPhoneLength(lengthNumber);
    setTempLength(lengthNumber);

    if (data.code) {
      setDefaultCode(data.code);
      setValue(data);

      props.setFieldValue(props.fieldName, {
        ...data,
        value: restOfNumber,
        phoneValue: finalPhoneValue,
      });

      props.item?.onPhoneChangeState?.({
        ...data,
        value: restOfNumber,
        phoneValue: finalPhoneValue,
      });
    }
  }



  const layoutDirection = useRTLDirection();

  // Open the modal
  function ShowHalfScreenModalFunction() {
    setShowHalfScreenModal(true);
  }

  // Render a country item in the modal list
  function renderItems(item: any, index: number) {
    return (
      <TouchableOpacity onPress={() => onPress(item)}>
        <CustomRowView style={styles.itemContainer}>
          <View style={styles.itemSection}>
            <CustomText>{item.name}</CustomText>
          </View>
          <View style={styles.itemSection}>
            <CustomText>{item.key}</CustomText>
          </View>
          <View style={styles.itemSection}>{item.value}</View>
        </CustomRowView>
      </TouchableOpacity>
    );
  }

  // Filter the country list based on search text
  const filteredData = useMemo(() => {
    const normalizedQuery = normalizeText(textInputValue);
    if (!normalizedQuery) {
      return select;
    }
    return select.filter(
      ({ name, key, code }: any) =>
        normalizeText(name).includes(normalizedQuery) ||
        normalizeText(key).includes(normalizedQuery) ||
        normalizeText(code).includes(normalizedQuery),
    );
  }, [textInputValue, select]);

  const handleSearch = useCallback((text: any) => {
    setTextInputValue(text);
  }, []);

  // Called when a country is selected (via modal or dropdown)
  function onPress(val: any) {
    // Update selection

    selectFunctionForDDL(val);
    setShowHalfScreenModal(false);

  }

  // Update country-related state based on selection
  async function selectFunction(data: any, countries: any[] = []) {
    if (!data) {
      const defaultCountry =
        props.item.defaultValue.code?.toUpperCase() || 'JO';
      const countriesData = countries?.length ? countries : select;
      data = countriesData?.find(
        (el: any) => el?.code?.toUpperCase() == defaultCountry,
      );
    }
    if (!data) {
      return;
    }

    let phoneCode = data?.dial_code?.replace('+', '') || '';
    const firstThreeDigits = props.item?.defaultValue?.phoneValue ? props.item?.defaultValue?.phoneValue?.slice(0, phoneCode?.length) : '';
    const restOfNumber = props.item?.defaultValue?.phoneValue ? props.item?.defaultValue?.phoneValue?.slice(phoneCode?.length) : '';
    if (phoneCode && firstThreeDigits && props.item?.defaultValue?.phoneValue) {
      setDefaultValue(restOfNumber)
    }
    else if (!phoneCode && firstThreeDigits && props.item?.defaultValue?.phoneValue) {
      const countriesData = countries?.length ? countries : select;
      data = countriesData?.find(
        (el: any) => {
          return firstThreeDigits == el?.key.replace('+', '')
        },
      );
      phoneCode = data?.dial_code?.replace('+', '') || ''
      setDefaultValue(restOfNumber)
    }

    setCountrieKey(phoneCode);
    const lengthNumber = data?.number_of_digits;
    const phoneValue = (data?.key + restOfNumber).replace(/\+/g, "");
    props.setPhoneLength(lengthNumber);
    setTempLength(lengthNumber);

    if (data.code) {

      setDefaultCode(data.code);
      setValue(data);
      props.setFieldValue(
        props.fieldName,
        {
          ...data,
          value: restOfNumber,
          phoneValue: phoneValue

        }
      );
      props.item?.onPhoneChangeState(
        {
          ...data,
          value: restOfNumber
          ,
          phoneValue: phoneValue

        }
      );
    }
  }


  // TEMP ...
  async function selectFunctionForDDL(data: any, countries: any[] = []) {
    if (!data) {
      const countriesData = countries?.length ? countries : select;
      data = countriesData?.find((el: any) => el?.code?.toUpperCase() === 'JO');
    }
    if (!data) {
      devLog('No data found for default country');
      return;
    }
    let phoneCode = data?.dial_code?.replace('+', '') || '';
    const restOfNumber = props.item?.defaultValue?.phoneValue?.slice(phoneCode?.length);
    const phoneValue = (data?.key + restOfNumber).replace(/\+/g, "");

    setValue(data);
    setCountrieKey(phoneCode);
    const lengthNumber = data?.number_of_digits;
    props.setPhoneLength(lengthNumber);
    setTempLength(lengthNumber);
    if (data.code) {
      setMobilePrefix(phoneValue)
      setDefaultCode(data.code);
      props.setFieldValue(
        props.fieldName,
        {
          ...data,
          value: defaultValue,
          phoneValue: phoneValue

        }
      );
      props.item?.onPhoneChangeState(
        {
          ...data,
          value: defaultValue
          ,
          phoneValue: phoneValue

        }
      );

    }
  }

  // Fetch countries from API, map to the expected format, and set the default country if available.
  async function getCountriesFunction() {
    try {
      let res: any = await getCountriesForPhoneNumber();
      if (!res) {
        devLog('No countries returned from API.');
        return;
      }

      const mappedSelect = res
        .filter((e: any) => e.code !== 'IL')
        .map((e: any) => ({
          ...e,
          key: e.dial_code,
          value: (
            <View style={styles.imageContainer}>
              <Image
                source={{
                  uri: `${BaseUrlSecondary}/assets/Countries/flags/${e.code.toLowerCase()}.png`,
                }}
                style={styles.cardImage}
              />
            </View>
          ),
        }));
      setSelect(mappedSelect);
      // Find and set the default country (if exists).
      const defaultCountry = mappedSelect.find(
        (e: any) => e?.code?.toUpperCase() === defaultCode?.toUpperCase(),
      );
      if (defaultCountry) {
        setValue(defaultCountry);
        devLog('Default country set:', defaultCountry);
      } else {
        devLog('Default country not found for code:', defaultCode);
      }
      selectFunction(null, mappedSelect);
    } catch (error) {
      devLog('Error fetching countries:', error);
    }
  }

  // PREFIX
  const [selection, setSelection] = useState();



  const onChangeText = useCallback((change: any) => {
    // if (props.item?.usePrefix && mobilePrefix) {
    //   change = change.replace(/[^\d]/g, '');
    //   if (!change.startsWith(mobilePrefix)) {
    //     props.setFieldValue(props.fieldName, mobilePrefix);
    //   } else {
    //     props.setFieldValue(props.fieldName, change);
    //   }
    // } else {
    //   props.setFieldValue(props.fieldName, change);
    // }
    const phoneValue = (value?.key + change).replace(/\+/g, "")
    setMobilePrefix(change)
    props.setFieldValue(props.fieldName, {
      ...value,
      value: change,
      phoneValue: phoneValue
    });
    if (props.item?.onPhoneChangeState) {
      props.item?.onPhoneChangeState({
        ...value,
        value: change,
        phoneValue: phoneValue
      });
    }

    if (props.item.roles?.length) {
      dispatch(applyRoles({
        listKey: 'key',
        formKey: props.item.formKey,
        roles: props.item.roles,
        triggerValue: {
          ...value,
          value: change,
          phoneValue: phoneValue
        },
        inputRefs: props.item.inputRefs,
        setFieldValue: props.item.setFieldValue,
        controlName: props.item.fieldName,
      }) as any);

    }
  }, [value])



  return (
    <>
      <View
        style={[
          styles.mainContainer,
          props.item?.mainContainer,
          props.hiddenField ? { display: 'none' } : null,
        ]}>
        {props.item?.label && (
          <TranslatedText
            AutoDirection={true}
            style={[styles.lable, props.item?.labelStyle]}>
            {props.item?.label}
          </TranslatedText>
        )}

        <CustomRowView
          style={[styles.inputContainer, props.item?.inputContainer]}>
          <CustomRowView
            style={[
              styles.selectContainer,
              props.item?.selectContainer,
              layoutDirection ? styles.containerRight : styles.containerLeft,
            ]}>
            {props.Attributes.useHalfScreenModalForPhoneNumber ? (
              props.staticCountry ? (
                <View
                  style={[
                    styles.selectButtonStyle,
                    props.item.disabled && styles.disabledSelectForPhoneNumber,
                    props.Attributes.selectButtonStyleForPhoneNumber,
                    layoutDirection
                      ? {
                        borderRadius: 0,
                        borderTopRightRadius: props.Attributes
                          .selectButtonStyleForPhoneNumber.borderRadius
                          ? props.Attributes.selectButtonStyleForPhoneNumber
                            .borderRadius
                          : wp(0.5) + hp(0.5),
                        borderBottomRightRadius: props.Attributes
                          .selectButtonStyleForPhoneNumber.borderRadius
                          ? props.Attributes.selectButtonStyleForPhoneNumber
                            .borderRadius
                          : wp(0.5) + hp(0.5),
                      }
                      : {
                        borderRadius: 0,
                        borderTopLeftRadius: props.Attributes
                          .selectButtonStyleForPhoneNumber.borderRadius
                          ? props.Attributes.selectButtonStyleForPhoneNumber
                            .borderRadius
                          : wp(0.5) + hp(0.5),
                        borderBottomLeftRadius: props.Attributes
                          .selectButtonStyleForPhoneNumber.borderRadius
                          ? props.Attributes.selectButtonStyleForPhoneNumber
                            .borderRadius
                          : wp(0.5) + hp(0.5),
                      },
                    {
                      backgroundColor: Colors.lightTernary,
                    },
                  ]}>
                  {value?.value ? (
                    <CustomRowView>
                      {value.value
                      }
                      <View style={styles.keyStyle}>
                        <CustomText>{value.key
                        }</CustomText>
                      </View>

                    </CustomRowView>


                  ) : (
                    <View
                      style={[
                        StyleSheet.absoluteFill,
                        { alignItems: 'center', justifyContent: 'center' },
                      ]}>
                      <ActivityIndicator size="small" color="#888" />
                    </View>
                  )}
                </View>
              ) : (
                <TouchableOpacity
                  disabled={props.item.disabled}
                  style={[
                    styles.selectButtonStyle,
                    props.Attributes.selectButtonStyleForPhoneNumber,
                    props.item.disabled && styles.disabledSelectForPhoneNumber,
                    layoutDirection
                      ? {
                        borderRadius: 0,
                        borderTopRightRadius: props.Attributes
                          .selectButtonStyleForPhoneNumber.borderRadius
                          ? props.Attributes.selectButtonStyleForPhoneNumber
                            .borderRadius
                          : wp(0.5) + hp(0.5),
                        borderBottomRightRadius: props.Attributes
                          .selectButtonStyleForPhoneNumber.borderRadius
                          ? props.Attributes.selectButtonStyleForPhoneNumber
                            .borderRadius
                          : wp(0.5) + hp(0.5),
                      }
                      : {
                        borderRadius: 0,
                        borderTopLeftRadius: props.Attributes
                          .selectButtonStyleForPhoneNumber.borderRadius
                          ? props.Attributes.selectButtonStyleForPhoneNumber
                            .borderRadius
                          : wp(0.5) + hp(0.5),
                        borderBottomLeftRadius: props.Attributes
                          .selectButtonStyleForPhoneNumber.borderRadius
                          ? props.Attributes.selectButtonStyleForPhoneNumber
                            .borderRadius
                          : wp(0.5) + hp(0.5),
                      },
                  ]}
                  onPress={ShowHalfScreenModalFunction}>
                  {value?.value ? (
                    <CustomRowView>
                      {value.value
                      }
                      <View style={styles.keyStyle}>
                        <CustomText>{value.key
                        }</CustomText>
                      </View>

                    </CustomRowView>


                  ) : (
                    <View
                      style={[
                        StyleSheet.absoluteFill,
                        { alignItems: 'center', justifyContent: 'center' },
                      ]}>
                      <ActivityIndicator size="small" color="#888" />
                    </View>
                  )}
                </TouchableOpacity>
              )
            ) : (
              <DropDown
                value={CountrieKey}
                disabled={props.item.disabled}
                textSize={textSize * 0.7}
                nonTextContent={true}
                notRemovable={true}
                items={select}
                listLabel={props.item.listLabelForPhoneNumber}
                listValue={props.item.listValueForPhoneNumber}
                onSelect={(val: any) => onPress(val)}
                singleEdge={true}
                searchLabel={props.item.searchLabelForPhoneNumber}
                useLocalSearch={true}
                defaultValue={defaultCode}
                dropDownSelectorStyle={[
                  styles.selectButtonStyle,
                  props.Attributes.selectButtonStyleForPhoneNumber,
                  props.item.disabled && styles.disabledSelectForPhoneNumber,
                  layoutDirection
                    ? styles.containerRight
                    : styles.containerLeft,
                ]}
                dropDownMenuStyle={[
                  props.Attributes.dropDownMenuStyleForPhoneNumber,
                  styles.dropDown,
                ]}
                searchInputContainerStyle={[
                  styles.selectButtonStyle,
                  layoutDirection
                    ? styles.containerRight
                    : styles.containerLeft,
                  props.Attributes.searchInputContainerStyleForPhoneNumber,
                ]}
              />
            )}
          </CustomRowView>

          <CustomTextInput
            inputContainerStyle={[
              styles.textInputContainerStyle,
              layoutDirection ? styles.containerLeft : styles.containerRight,
              props.item?.inputForPhoneNumber,
              props.item?.disabled && styles.disabledInputContainerStyle,
            ]}
            onFocus={() => {
              // props.item.isFoucs = true;
            }}
            placeholderTextColor={props.placeholderTextColor}
            editable={!props.item?.disabled}
            defaultValue={defaultValue}
            onChangeText={onChangeText}
            selection={selection}
            onBlur={(val: any) => {
              props.item?.onBlurForText && props.item?.onBlurForText(props.b.value)

              if (props.item.dependencies?.length) {
                dispatch(
                  applyDependencies({
                    dependencies: props.item.dependencies,
                    triggerValue: props.b.value,
                    allValues: value,
                    formKey: props?.formKey,
                    inputRefs: props?.inputRefs,
                    setFieldValue: props?.setFieldValue,
                    dependencyType: props.item.dependencyType
                  } as any)
                );
              }
            }}
            keyboardType={'number-pad'}
            value={props.b.value}
            style={[
              styles.textInputStyle,
              props.item?.disabled && styles.disabledTextInputStyle,
              layoutDirection ? styles.containerLeft : styles.containerRight,
            ]}
          />
        </CustomRowView>
        {props.errors?.value && props.touched && (
          <CustomRowView style={[styles.alertView]}>
            <TranslatedText AutoDirection={true} style={styles.alertTextStyle}>
              {props.errors?.value}
            </TranslatedText>
            {!props.errors?.value?.includes('required')
              &&
              <>
                <CustomText
                  style={[styles.alertTextStyle, styles.alertCustomTextStyle]}
                  AutoDirection={true}>
                  {tempLength}
                </CustomText>
                <TranslatedText
                  style={[styles.alertTextStyle, styles.alertCustomTextStyle]}
                  AutoDirection={true}>
                  digits
                </TranslatedText>

              </>
            }
          </CustomRowView>
        )}
      </View>

      <HalfScreenModal
        modalView={{ height: '93%' }}
        onCloseModal={() => { }}
        modalVisible={showHalfScreenModal}
        setModalVisible={setShowHalfScreenModal}
        modalHeader="Choose Country"
        fixedSection={
          <CustomRowView style={styles.SearchInputContainerForPopUp}>
            <SearchIcon
              style={[]}
              size={hp(2) + wp(1.5)}
              color={Colors.ternary}
            />

            <CustomTextInput
              onChangeText={handleSearch}
              style={[styles.searchInputForPopUp]}
              placeholder={translateKey('Search')}
              value={textInputValue}
              placeholderTextColor={props.placeholderTextColor}
            />
          </CustomRowView>
        }>
        {/* Fixed . */}

        <>
          <FlatList
            renderItem={({ item, index }) => renderItems(item, index)}
            nestedScrollEnabled={true}
            scrollEnabled={false}
            data={filteredData}
            keyExtractor={(item: any, index: any) => item.code + String(index)} // using country code as unique key
          />
        </>
      </HalfScreenModal>
    </>
  );
}
