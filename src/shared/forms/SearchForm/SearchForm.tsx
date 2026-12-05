import { StyleSheet, TextInput, View } from 'react-native';
import React, { useCallback, useEffect, useLayoutEffect } from 'react';
import { Formik } from 'formik';
import { useState } from 'react';
import {
  Button,
  ButtonItemType,
  Checkbox,
  CustomRowView,
  CustomTextInput,
  DateTextInput,
  DocumentPickercomponent,
  DropDown,
  FormikRadioButtonGroup,
  IconButton,
  MultiSelectList,
  MultiValueInput,
  PhoneNumberInput,
  PrimaryButton,
} from '@/shared/ui';
import { Colors } from '@/shared/theme/colors';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import * as yup from 'yup';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { FunctionWithParamsType } from '@/shared/types/common';
import type { KeyboardType } from 'react-native/Libraries/Components/TextInput/TextInput';
import GlobalStyles, {
  insideMargin,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { CultureId, arCultureId } from '@/shared/config/env';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import Fonts from '@/shared/theme/typography';
import useSelectedLanguage from '@/shared/hooks/useLanguage';
import { devLog } from '@/shared/utils/logger';

const email_Regex =
  /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

type ValidationProps = {
  type:
  | 'max'
  | 'min'
  | 'required'
  | 'matches'
  | 'test'
  | 'email'
  | 'phoneNumber';
  params: any[];
};

export type ControlsFields = {
  controlName: string | number;
  type:
  | 'select'
  | 'text'
  | 'date'
  | 'note'
  | 'radio'
  | 'document'
  | 'phoneNumber'
  | 'quantity'
  | 'checkBox'
  | 'children'
  | 'MultiSelectList'
  | 'MultiValueInput';
  validationType: 'string' | 'number' | 'date' | 'non';
  useMinimumTomorrowValidation?: boolean;
  placeHolder?: string;
  label?: string;
  validations: ValidationProps[];
  listItems?: any[] | null;
  listKey?: string;
  listValue?: string;
  disabled?: boolean;
  dependencyInput?: any[];
  dependencyFunction?: any;
  useStateFunction?: any;
  saveValue?: string;
  modeForDate?: any;
  textColorForDate?: any;
  dateValue?: any;
  radioButtons?: ButtonItemType[];
  radioButtonActiveColor?: string;
  radioButtonsTitleStyle?: any;
  radioButtonsTouchableOpacityStyle?: any;
  radioButtonstextColer?: any;
  radioButtonsMainContainerStyle?: any;
  radioButtonTintColor?: string;
  radioButtonsGroupTitle?: string;
  keyboardType?: KeyboardType;
  fileResponse?: any;
  setFileResponse?: any;
  searchable?: boolean;
  hideDocumentEyeIcon?: boolean;
  hideDocumentDonwloadIcon?: boolean;
  onDocumentDownloadIcon?: FunctionWithParamsType;
  onDocumentEyeIcon?: FunctionWithParamsType;
  hidePrimaryButton?: boolean;
  icon?: any;
  iconColor?: string;
  iconSize?: any;
  inputContainerForText?: any;
  disabledContainerInputForText?: any;
  secureTextEntry?: any;
  iconFunction?: any;
  iconDisabled?: any;
  dateContainerStyles?: any;
  onBlurForText?: any;
  inputMode?: any;
  onPhoneChangeState?: any;
  searchLabelForDropDown?: any;
  useLocalSearchForDropDown?: any;
  onClickFunctionDropDown?: any;
  onScrollEndReachedFunctionDropDown?: any;
  onSearchFunctionDropDown?: any;
  notRemovableDropDown?: any;
  labelStyle?: any;
  translateValues?: boolean;
  autoDirectionLabel?: boolean;
  mainContainer?: any;

  listLabelForPhoneNumber?: any;
  listValueForPhoneNumber?: any;
  searchLabelForPhoneNumber?: any;
  inputForPhoneNumber?: any;
  usePrefix?: boolean;

  checkboxChildren?: any;
  children?: any;
  defaultValue: string | number | Date | null;
  defaultCountryCode?: string;
};

type FormProps = {
  controlsFields: ControlsFields[];
  onSubmitPrimaryButton?: FunctionWithParamsType;
  submitBtnLabelPrimaryButton?: string;
  onSubmitSecondaryButton?: FunctionWithParamsType;
  submitBtnLabelSecondaryButton?: string;
  stylePrimaryButton?: Object;
  styleSecondaryButton?: Object;
  showSecondaryButton?: boolean;
  customViewContent?: any,
  disabledPrimaryButton?: boolean;
  disabledSecondaryButton?: boolean;
  inputStylesForSelect?: any;
  dropdownStylesForSelect?: any;
  boxStylesForSelect?: any;
  primaryButtonTextForDocument?: string;
  SecondaryButtonTextForDocument?: string;
  titleForDocument?: string;
  SecondaryButtonFunctionForDocument?: any;
  hideDocumentEyeIcon?: boolean;
  hideDocumentDonwloadIcon?: boolean;
  onDocumentDownloadIcon?: FunctionWithParamsType;
  onDocumentEyeIcon?: FunctionWithParamsType;
  hideDocumentPrimaryBtn?: boolean;
  hideDocumentSecondaryBtn?: boolean;
  documnetBrowseBtnText?: string;
  closeDocumentModalAfterAdd?: boolean;
  placeHolderForDocument?: string;
  hidePrimaryButton?: boolean;
  styleSecondaryButtonText?: any;
  stylePrimaryButtonText?: any;
  buttonContainerStyle?: any;
  allInputContainerStyle?: any;
  loadingPrimaryButton?: boolean;
  loadingSecondaryButton?: boolean;
  childrenSecondaryButton?: any;
  childrenPrimaryButton?: any;

  selectButtonStyleForPhoneNumber?: any;
  dropDownMenuStyleForPhoneNumber?: any;
  searchInputContainerStyleForPhoneNumber?: any;
  useHalfScreenModalForPhoneNumber?: any;
};

export function createYupSchema(
  schema: any,
  config: any,
  phoneLength?: number,
) {
  const y = yup as any;
  let { controlName, validationType, validations = [] } = config;

  /*
 #A.T
 Referring to node_modules\yup\index.js
 Package can accept email without domain (test@test).
 To avoid overwriting the package file
 checking for the email type and modifying it for (Email)
 Regular Expression.
*/
  if (validations?.length) {
    const emailValidationIndex = validations.findIndex(
      (validation: any) => validation.type === 'email',
    );

    const phoneValidationIndex = validations.findIndex(
      (validation: any) => validation.type === 'phoneNumber',
    );

    // If found, modify its type and params
    if (emailValidationIndex !== -1) {
      validations[emailValidationIndex].type = 'matches';
      validations[emailValidationIndex].params = [
        email_Regex,
        ...validations[emailValidationIndex].params,
      ];
    }
    if (phoneValidationIndex !== -1) {
      validations.push({
        type: 'min',
        params: [phoneLength, 'Phone number cannot be less than'],
      });
      validations.push({
        type: 'max',
        params: [phoneLength, 'Phone number cannot exceed'],
      });
    }
  }

  if (!y[validationType]) {
    return schema;
  }
  let validator = y[validationType]();

  if (validationType === 'number') {
    validator = validator.typeError('Please enter a valid number');
  }

  // Special date validation for minimumTomorrow
  if (config.type === 'date' && config.useMinimumTomorrowValidation) {
    const tomorrow = new Date();
    tomorrow.setHours(0, 0, 0, 0);
    tomorrow.setDate(tomorrow.getDate() + 1);

    validator = validator.min(tomorrow, 'Date cannot be earlier than tomorrow');
  }

  validations.forEach((validation: any) => {
    const { params, type } = validation;
    if (!validator[type]) {
      return;
    }
    validator = validator[type](...params);
  });

  // if (config?.type == 'phoneNumber') {
  //   validator = validator
  //     .min(
  //       phoneLength,
  //       `Phone number cannot be less than ${phoneLength} digits`,
  //     )
  //     .max(phoneLength, `Phone number cannot exceed ${phoneLength} digits`);
  // }

  schema[controlName] = validator;

  return schema;
}

const setFormValue = (setField: any, fieldName: string) => { };

const SearchForm = (props: FormProps) => {
  const SelectedLanguage: any = useSelectedLanguage();

  const [langKey, setLangKey] = useState(0);

  useLayoutEffect(() => {
    setLangKey(prev => prev + 1); // Re-render form on language change
  }, [SelectedLanguage]);

  const [PressedButton, setPressedButton] = useState('primary');
  const [phoneLength, setPhoneLength] = useState(12); // Default length, updates dynamically

  const getInitialValues = () => {
    const formValues = props.controlsFields;

    const inObj = Object.fromEntries(
      formValues.map(value => {
        return [
          value.controlName,
          value.defaultValue ? value.defaultValue : '',
        ];
      }),
    );
    return inObj;
  };

  useEffect(() => {
    // getInitialValues();
  }, []);

  const getInitialValuesCB = useCallback(getInitialValues, []);

  const setFormFields = (
    item: any,
    e: any,
    b: any,
    errors: any,
    isValid: any,
    touched: any,
    setFieldValue: any,
    index: any,
  ) => {
    const fieldName: string = item.controlName;
    const type = item.type; //Input Type
    const fieldKeyboardType: KeyboardType = item.keyboardType
      ? item.keyboardType
      : 'default';
    if (
      type !== 'select' &&
      type !== 'date' &&
      type !== 'note' &&
      type !== 'radio' &&
      type !== 'document' &&
      type !== 'phoneNumber' &&
      type !== 'quantity' &&
      type !== 'checkBox' &&
      type !== 'children' &&
      type !== 'MultiSelectList' &&
      type !== 'MultiValueInput'
    ) {
      return (
        <View key={index} style={styles.inputContainer}>
          {item.label && (
            <CustomRowView>
              <TranslatedText
                AutoDirection={true}
                style={[
                  styles.lable,
                  CultureId === arCultureId
                    ? {}
                    : { fontFamily: Fonts.ternary },
                  item?.labelStyle,
                ]}
              >
                {item?.label}
              </TranslatedText>
            </CustomRowView>
          )}
          <CustomTextInput
            inputContainerStyle={[
              item.disabled
                ? styles.disabledContainerInputForText
                : styles.inputContainerForText,
              item.disabled
                ? item.disabledContainerInputForText
                : item.inputContainerForText,
            ]}
            placeholderTextColor={Colors.black}
            style={[
              item.disabled ? styles.disabledInputForText : styles.inputForText,
            ]}
            onChangeText={e(`${fieldName}`)}
            value={b[fieldName]}
            keyboardType={fieldKeyboardType}
            key={fieldName}
            editable={item.disabled ? false : true}
            placeholder={translateKey(item.placeHolder)}
            secureTextEntry={item.secureTextEntry}
            onBlur={
              item.onBlurForText
                ? () => item?.onBlurForText(b[fieldName])
                : () => { }
            }
            inputMode={item.inputMode ? item.inputMode : 'text'}
            children={
              item.icon && (
                <IconButton
                  onPress={item.iconFunction}
                  disabled={item.iconDisabled || item.disabled}
                  style={
                    item.disabled
                      ? styles.disabledInputIconForText
                      : styles.inputIconForText
                  }
                  name={
                    <item.icon
                      size={item.iconSize ? item.iconSize : wp(1.5) + hp(1.5)}
                      color={item.iconColor || Colors.secondary}
                    />
                  }
                />
              )
            }
          />

          {errors[fieldName] && touched[fieldName] && (
            <CustomRowView style={styles.alertView}>
              <TranslatedText
                AutoDirection={true}
                style={styles.alertTextForText}
              >
                {errors[fieldName]}
              </TranslatedText>
            </CustomRowView>
          )}
        </View>
      );
    } else if (type === 'date') {
      return (
        <View key={index} style={[styles.inputContainer, item?.mainContainer]}>
          {item.label && (
            <CustomRowView>
              <TranslatedText
                AutoDirection={true}
                style={[
                  styles.lable,
                  CultureId === arCultureId
                    ? {}
                    : { fontFamily: Fonts.ternary },
                  item?.labelStyle,
                ]}
              >
                {item?.label}
              </TranslatedText>
            </CustomRowView>
          )}
          <DateTextInput
            iconColor={item.iconColor}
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
            formValues={b[fieldName]}
            inputName={translateKey(item.placeHolder)}
            onConfirm={async (date: any) => {
              setFieldValue(fieldName, date);
              if (item.useStateFunction) {
                item.useStateFunction(date);
              }
            }}
            disabled={item.disabled}
          />

          {errors[fieldName] && touched[fieldName] && (
            <CustomRowView style={styles.alertView}>
              <TranslatedText
                AutoDirection={true}
                style={styles.alertTextForText}
              >
                {errors[fieldName]}
              </TranslatedText>
            </CustomRowView>
          )}
        </View>
      );
    } else if (type === 'quantity') {
      return (
        <View key={index} style={styles.inputContainer}>
          {item.label && (
            <CustomRowView>
              <TranslatedText
                AutoDirection={true}
                style={[
                  styles.lable,
                  CultureId == arCultureId ? {} : { fontFamily: Fonts.ternary },
                  item?.labelStyle,
                ]}
              >
                {item?.label}
              </TranslatedText>
            </CustomRowView>
          )}
          <CustomRowView>
            <Button
              textColor={Colors.black}
              inputContainerStyle={{ backgroundColor: Colors.white }}
              buttonContainerHeight={{ height: hp(5) }}
              buttonContainerWidth={{ width: wp(50) }}
              currentValue={b[fieldName]}
              onPress={(quantity: any) => {
                {
                  setFieldValue(fieldName, quantity);
                  if (item.useStateFunction) {
                    item.useStateFunction(quantity);
                  }
                }
              }}
            ></Button>
          </CustomRowView>
        </View>
      );
    } else if (type === 'phoneNumber') {
      return (
        <PhoneNumberInput
          item={item}
          index={index}
          Attributes={props}
          fieldName={fieldName}
          errors={errors[fieldName]}
          b={b[fieldName]}
          setFieldValue={setFieldValue}
          touched={touched[fieldName]}
          setPhoneLength={setPhoneLength}
          staticCountry={item.staticCountry}
          key={index} // or key={index}
          defaultCountryCode={item?.defaultCountryCode}
        />
      );
    } else if (type === 'document') {
      return (
        <View
          style={[styles.inputContainer, { marginVertical: hp(3) }]}
          key={index}
        >
          <DocumentPickercomponent
            SecondaryButtonFunction={props.SecondaryButtonFunctionForDocument}
            title={props.titleForDocument}
            primaryButtonText={props.primaryButtonTextForDocument}
            SecondaryButtonText={props.SecondaryButtonTextForDocument}
            fileParentResponse={item.fileResponse}
            setFileResponse={item.setFileResponse}
            onDownloadPress={(file: any) => item.onDocumentDownloadIcon
              ? item.onDocumentDownloadIcon(file)
              : null}
            onEyeIconPress={(file: any) => item.onDocumentEyeIcon ? item.onDocumentEyeIcon(file) : null}
            hideDownloadIcon={item.hideDocumentDonwloadIcon}
            hideEyeIcon={item.hideDocumentEyeIcon}
            placeHolder={props.placeHolderForDocument}
            closeModalAfterAdd={props.closeDocumentModalAfterAdd}
            hidePrimaryBtn={props.hideDocumentPrimaryBtn}
            hideSecondaryBtn={props.hideDocumentSecondaryBtn}
            browseBtnText={props.documnetBrowseBtnText} setFieldValue={undefined} item={undefined} />
        </View>
      );
    } else if (type === 'note') {
      return (
        <View key={index} style={[styles.inputContainer, item?.mainContainer]}>
          {item.label && (
            <CustomRowView>
              <TranslatedText
                AutoDirection={true}
                style={[
                  styles.lable,
                  CultureId == arCultureId ? {} : { fontFamily: Fonts.ternary },
                  item?.labelStyle,
                ]}
              >
                {item?.label}
              </TranslatedText>
            </CustomRowView>
          )}
          <TextInput
            placeholderTextColor={Colors.black}
            style={[
              item.disabled
                ? styles.disabledNoteInput
                : [styles.noteInput, item.inputContainerForText],
              CultureId == arCultureId
                ? { textAlign: 'right', fontFamily: Fonts.Arabic }
                : { fontFamily: Fonts.primary },
            ]}
            onChangeText={e(`${fieldName}`)}
            value={b[fieldName]}
            keyboardType={fieldKeyboardType}
            key={fieldName}
            editable={item.disabled ? false : true}
            placeholder={translateKey(item.placeHolder)}
            multiline={true}
          />

          {errors[fieldName] && touched[fieldName] && (
            <CustomRowView style={styles.alertView}>
              <TranslatedText
                AutoDirection={true}
                style={styles.alertTextForText}
              >
                {errors[fieldName]}
              </TranslatedText>
            </CustomRowView>
          )}
        </View>
      );
    } else if (type === 'radio') {
      return (
        <FormikRadioButtonGroup
          horizontal={false}
          key={fieldName}
          activeColor={
            item.radioButtonActiveColor
              ? item.radioButtonActiveColor
              : Colors.primary
          }
          tintColor={
            item.radioButtonTintColor
              ? item.radioButtonTintColor
              : Colors.ternary
          }
          buttons={item?.radioButtons?.length ? item.radioButtons : null}
          formErrors={errors}
          formTouched={touched}
          setFieldValue={setFieldValue}
          formValues={b}
          groupTitle={item?.radioButtonsGroupTitle}
          inputName={fieldName}
          useCircleButton
          titleStyle={item.radioButtonsTitleStyle}
          TouchableOpacityStyle={item.radioButtonsTouchableOpacityStyle}
          mainContainerStyle={item.radioButtonsMainContainerStyle}
          textColer={item.radioButtonstextColer}
        />
      );
    } else if (type === 'checkBox') {
      return (
        <View key={index} style={[styles.inputContainer, item?.mainContainer]}>
          {item.label && (
            <CustomRowView>
              <TranslatedText
                AutoDirection={true}
                style={[
                  styles.lable,
                  CultureId === arCultureId
                    ? {}
                    : { fontFamily: Fonts.ternary },
                  item?.labelStyle,
                ]}
              >
                {item?.label}
              </TranslatedText>
            </CustomRowView>
          )}

          <Checkbox
            children={item.checkboxChildren}
            key={fieldName}
            inputName={fieldName}
            title={item?.placeHolder}
            onPress={async (date: any) => {
              devLog(date, 'onPress @@@@@@@@@@@');
              setFieldValue(fieldName, date);
              if (item.useStateFunction) {
                item.useStateFunction(date);
              }
            }}
          />
          {errors[fieldName] && touched[fieldName] && (
            <CustomRowView style={styles.alertView}>
              <TranslatedText
                AutoDirection={true}
                style={styles.alertTextForText}
              >
                {errors[fieldName]}
              </TranslatedText>
            </CustomRowView>
          )}
        </View>
      );
    } else if (type === 'children') {
      return (
        <View key={index} style={[styles.inputContainer, item?.mainContainer]}>
          {item.label && (
            <CustomRowView>
              <TranslatedText
                AutoDirection={true}
                style={[
                  styles.lable,
                  CultureId === arCultureId
                    ? {}
                    : { fontFamily: Fonts.ternary },
                  item?.labelStyle,
                ]}
              >
                {item?.label}
              </TranslatedText>
            </CustomRowView>
          )}
          {item.children}
          {errors[fieldName] && touched[fieldName] && (
            <CustomRowView style={styles.alertView}>
              <TranslatedText
                AutoDirection={true}
                style={styles.alertTextForText}
              >
                {errors[fieldName]}
              </TranslatedText>
            </CustomRowView>
          )}
        </View>
      );
    } else if (type === 'MultiSelectList') {
      item.listItems =
        item.listItems?.length &&
        item.listItems?.map(
          (el: any) =>
            (el = { ...el, key: el[item.listKey], value: el[item.listValue] }),
        );
      return (
        <View key={index} style={[styles.inputContainer, item?.mainContainer]}>
          {item.label && (
            <CustomRowView>
              <TranslatedText
                AutoDirection={true}
                style={[
                  styles.lable,
                  CultureId === arCultureId
                    ? {}
                    : { fontFamily: Fonts.ternary },
                  item?.labelStyle,
                ]}
              >
                {item?.label}
              </TranslatedText>
            </CustomRowView>
          )}

          <MultiSelectList
            iconColor={item.iconColor}
            onClickFunction={item.onClickFunctionDropDown}
            dropDownSelectorStyle={props.boxStylesForSelect}
            dropDownMenuStyle={props.dropdownStylesForSelect}
            searchInputContainerStyle={props.inputStylesForSelect}
            defaultValue={item.defaultValue}
            placeHolder={item.placeHolder ? item.placeHolder : null}
            onSelect={async (val: any) => {
              item.useStateFunction && item.useStateFunction(val);
              if (b[fieldName] === val[item.listKey]) {
                return;
              }
              setFieldValue(fieldName, val);
            }}
            listValue={item.listValue}
            listKey={item.listKey}
            items={item.listItems}
            disabled={item.disabled}
          />

          {errors[fieldName] && touched[fieldName] && (
            <CustomRowView style={styles.alertView}>
              <TranslatedText
                AutoDirection={true}
                style={styles.alertTextForText}
              >
                {errors[fieldName]}
              </TranslatedText>
            </CustomRowView>
          )}
        </View>
      );
    } else if (type === 'MultiValueInput') {
      return (
        <View key={index} style={[styles.inputContainer, item?.mainContainer]}>
          {item.label && (
            <CustomRowView>
              <TranslatedText
                AutoDirection={true}
                style={[
                  styles.lable,
                  CultureId === arCultureId
                    ? {}
                    : { fontFamily: Fonts.ternary },
                  item?.labelStyle,
                ]}
              >
                {item?.label}
              </TranslatedText>
            </CustomRowView>
          )}
          <MultiValueInput
            disabled={item.disabled}
            defaultValue={item.defaultValue}
            onSelect={async (val: any) => {
              item.useStateFunction && item.useStateFunction(val);
              if (b[fieldName] === val[item.listKey]) {
                return;
              }
              setFieldValue(fieldName, val);
            }}
          />
          {errors[fieldName] && touched[fieldName] && (
            <CustomRowView style={styles.alertView}>
              <TranslatedText
                AutoDirection={true}
                style={styles.alertTextForText}
              >
                {errors[fieldName]}
              </TranslatedText>
            </CustomRowView>
          )}
        </View>
      );
    } else {
      item.listItems =
        item.listItems?.length &&
        item.listItems?.map(
          (el: any) =>
            (el = { ...el, key: el[item.listKey], value: el[item.listValue] }),
        );
      const defaultOption =
        item?.listItems?.length &&
        b[fieldName] &&
        item.listItems.find((option: any) => option.key === b[fieldName]);

      return (
        <View key={index} style={[styles.inputContainer, item?.mainContainer]}>
          {item.label && (
            <CustomRowView>
              <TranslatedText
                AutoDirection={true}
                style={[
                  styles.lable,
                  CultureId === arCultureId
                    ? {}
                    : { fontFamily: Fonts.ternary },
                  item?.labelStyle,
                ]}
              >
                {item?.label}
              </TranslatedText>
            </CustomRowView>
          )}
          <DropDown
            value={b[fieldName]}
            iconColor={item.iconColor}
            translateValues={
              item.translateValues ? item.translateValues : false
            }
            notRemovable={item.notRemovableDropDown}
            onSearch={item.onSearchFunctionDropDown}
            onScrollEndReached={item.onScrollEndReachedFunctionDropDown}
            onClickFunction={item.onClickFunctionDropDown}
            dropDownSelectorStyle={props.boxStylesForSelect}
            dropDownMenuStyle={props.dropdownStylesForSelect}
            searchInputContainerStyle={props.inputStylesForSelect}
            searchLabel={item.searchLabelForDropDown}
            useLocalSearch={item.useLocalSearchForDropDown}
            defaultValue={item.defaultValue}
            placeHolder={item.placeHolder ? item.placeHolder : null}
            onSelect={async val => {
              item.useStateFunction && item.useStateFunction(val);
              if (b[fieldName] === val[item.listKey]) {
                return;
              }
              setFieldValue(fieldName, val[item.listKey]);
              if (item.dependencyInput) {
                for (
                  let index = 0;
                  index < item.dependencyInput.length;
                  index++
                ) {
                  const e = item.dependencyInput[index];

                  if (item.dependencyFunction) {
                    for (
                      let index = 0;
                      index < item.dependencyFunction.length;
                      index++
                    ) {
                      if (e.key == item.dependencyFunction[index].key) {
                        const A =
                          await item.dependencyFunction[index].function(val);
                        A && setFieldValue(e.value, A[e.key]?.toString());
                      }
                      continue;
                    }
                    continue;
                  }
                  setFieldValue(e.value, val[e.key]?.toString());
                }
              }
            }}
            listLabel={item.listValue}
            listValue={item.listKey}
            items={item.listItems}
            disabled={item.disabled}
          />

          {errors[fieldName] && touched[fieldName] && (
            <CustomRowView style={styles.alertView}>
              <TranslatedText
                AutoDirection={true}
                style={styles.alertTextForText}
              >
                {errors[fieldName]}
              </TranslatedText>
            </CustomRowView>
          )}
        </View>
      );
    }
  };

  const validateSchemaCB = useCallback(
    (schema: any, config: any) => {
      return createYupSchema(schema, config, phoneLength); // Pass `phoneLength`
    },
    [phoneLength],
  ); // Ensure it updates when phoneLength changes

  const yepSchema = props.controlsFields?.reduce(validateSchemaCB, {});
  const validateSchema = yup.object().shape(yepSchema);

  return (
    <View style={styles.formContainer}>
      <Formik
        key={langKey}
        enableReinitialize
        validateOnMount={true}
        initialValues={{
          ...getInitialValues(),
        }}
        validationSchema={validateSchema}
        onSubmit={(values, { resetForm }) => {
          if (PressedButton === 'Secondary') {
            // Check if onSubmitSecondaryButton is provided and call it
            if (props.onSubmitSecondaryButton) {
              props.onSubmitSecondaryButton(values, true, resetForm);
            } else {
              devLog('Secondary button submit function is not defined');
            }
          } else {
            // Check if onSubmitPrimaryButton is provided and call it
            if (props.onSubmitPrimaryButton) {
              props.onSubmitPrimaryButton(values, true, resetForm);
            } else {
              devLog('Primary button submit function is not defined');
            }
          }
        }}
      >
        {({
          setFieldValue,
          handleChange,
          handleBlur,
          handleSubmit,
          values,
          errors,
          isValid,
          touched,
        }) => {
          return (
            <View style={styles.mainContainer}>
              <View
                style={[styles.allInputContainer, props.allInputContainerStyle]}
              >
                {props.controlsFields &&
                  props.controlsFields.length &&
                  props.controlsFields.map((item: any, index: any) => {
                    // console.log(errors , 'Errors ? ');

                    return setFormFields(
                      item,
                      handleChange,
                      values,
                      errors,
                      isValid,
                      touched,
                      setFieldValue,
                      index,
                    );
                  })}
              </View>

              {props.customViewContent ? props.customViewContent : null}

              {props.showSecondaryButton ? (
                <View
                  style={[styles.buttonContainer, props.buttonContainerStyle]}
                >
                  <View style={styles.primaryButton}>
                    <PrimaryButton
                      loading={props.loadingPrimaryButton}
                      disabled={props.disabledPrimaryButton}
                      style={[styles.button, props.stylePrimaryButton]}
                      onPress={() => {
                        setPressedButton('primary');
                        !isValid
                          ? props.onSubmitPrimaryButton &&
                          props.onSubmitPrimaryButton(values, isValid)
                          : null;
                        handleSubmit();
                      }}
                      textStyle={[
                        styles.buttonText,
                        props.stylePrimaryButtonText,
                      ]}
                      name={
                        props.submitBtnLabelPrimaryButton
                          ? props.submitBtnLabelPrimaryButton
                          : 'Save'
                      }
                    >
                      {props.childrenPrimaryButton}
                    </PrimaryButton>
                  </View>
                  <View style={styles.primaryButton}>
                    <PrimaryButton
                      loading={props.loadingSecondaryButton}
                      disabled={props.disabledSecondaryButton}
                      style={[styles.button, props.styleSecondaryButton]}
                      onPress={() => {
                        setPressedButton('Secondary');
                        !isValid
                          ? props.onSubmitSecondaryButton &&
                          props.onSubmitSecondaryButton(values, isValid)
                          : null;
                        handleSubmit();
                      }}
                      textStyle={[
                        styles.buttonText,
                        props.styleSecondaryButtonText,
                      ]}
                      name={
                        props.submitBtnLabelSecondaryButton
                          ? props.submitBtnLabelSecondaryButton
                          : 'Save'
                      }
                    >
                      {props.childrenSecondaryButton}
                    </PrimaryButton>
                  </View>
                </View>
              ) : !props.hidePrimaryButton ? (
                <PrimaryButton
                  loading={props.loadingPrimaryButton}
                  disabled={props.disabledPrimaryButton}
                  style={[styles.button, props.stylePrimaryButton]}
                  onPress={() => {
                    setPressedButton('primary');
                    !isValid
                      ? props.onSubmitPrimaryButton &&
                      props.onSubmitPrimaryButton(values, isValid)
                      : null;
                    handleSubmit();
                  }}
                  textStyle={[styles.buttonText, props.stylePrimaryButtonText]}
                  name={
                    props.submitBtnLabelPrimaryButton
                      ? props.submitBtnLabelPrimaryButton
                      : 'Save'
                  }
                >
                  {props.childrenPrimaryButton}
                </PrimaryButton>
              ) : (
                ''
              )}
            </View>
          );
        }}
      </Formik>
    </View>
  );
};
const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputContainer: {
    width: wp(90),
  },
  lable: {
    color: Colors.black,
    fontSize: textSize,
    marginVertical: insideMargin,
  },
  button: {
    marginTop: outsideMargin + hp(3),
    width: '90%',
    backgroundColor: Colors.primary,
    padding: wp(0.8) + hp(0.5),
    borderRadius: hp(180),
    minWidth: wp(40),
  },
  buttonText: {
    color: Colors.white,
    fontSize: textSize,
  },
  disabledNoteInput: {
    ...GlobalStyles.globalInput,
    ...GlobalStyles.globalDisabledlInput,
    padding: mainpadding,
    height: hp(15),
    textAlignVertical: 'top',
  },
  noteInput: {
    ...GlobalStyles.globalInput,
    padding: mainpadding,
    height: hp(15),
    textAlignVertical: 'top',
  },
  buttonContainer: {
    height: hp(10),
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: wp(100),
    flex: 0.3,
    marginVertical: insideMargin,
    marginTop: outsideMargin,
  },
  primaryButton: {
    flex: 0.4,
    width: wp(100),
  },

  alertView: {
    marginBottom: insideMargin,
  },

  alertTextForText: {
    color: 'red',
    marginHorizontal: outsideMargin,
  },
  inputContainerForText: { ...GlobalStyles.globalInput },
  inputIconForText: { ...GlobalStyles.globalInputIcon },
  disabledInputIconForText: { ...GlobalStyles.globalDisabledInputIcon },
  inputForText: { ...GlobalStyles.globalTextInput },
  disabledInputForText: {
    ...GlobalStyles.globalTextInput,
    ...GlobalStyles.globalDisabledTextInput,
  },
  disabledContainerInputForText: {
    ...GlobalStyles.globalInput,
    ...GlobalStyles.globalDisabledlInput,
  },
  allInputContainer: {
    flex: 0.7,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
export default SearchForm;
