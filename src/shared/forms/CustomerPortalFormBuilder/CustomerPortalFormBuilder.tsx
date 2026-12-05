import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { View } from 'react-native';
import { Formik } from 'formik';
import * as yup from 'yup';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';

import useSelectedLanguage from '@/shared/hooks/useLanguage';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.styles';
import {
  initFieldsState,
  removeForm,
} from '@/shared/forms/store/CustomerPortalFormBuilderActions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';

import {
  ControlsFields,
  FormProps,
  skipTypes,
} from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.types';

import { CustomRowView, PrimaryButton } from '@/shared/ui';
import GlobalStyles from '@/shared/theme/globalStyles';
import FormFieldsSection from '@/shared/forms/CustomerPortalFormBuilder/FormFieldsSection';
import { devLog } from '@/shared/utils/logger';

// ------------------------------------------------------
// VALIDATION UTILITIES
// ------------------------------------------------------

const email_Regex =
  /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

export function createYupSchema(
  schema: Record<string, any>,
  config: any,
  phoneLength?: number,
) {
  if (skipTypes.includes(config?.type)) return schema;

  const y = yup as any;
  let validator: any = null;

  const { controlName, validationType, validations = [] } = config;

  // ----------------------------------
  // Email & Phone preprocessing
  // ----------------------------------

  const emailIndex = validations.findIndex((v: any) => v.type === 'email');
  const phoneIndex = validations.findIndex(
    (v: any) => v.type === 'phoneNumber',
  );

  if (emailIndex !== -1) {
    validations[emailIndex].type = 'matches';
    validations[emailIndex].params = [
      email_Regex,
      ...validations[emailIndex].params,
    ];
  }

  if (phoneIndex !== -1) {
    validations.push({
      type: 'min',
      params: [phoneLength, 'Phone number cannot be less than'],
    });
    validations.push({
      type: 'max',
      params: [phoneLength, 'Phone number cannot exceed'],
    });
  }

  // ----------------------------------
  // Special: phoneNumber object
  // ----------------------------------

  if (config?.type === 'phoneNumber') {
    const len = phoneLength || 0;

    validator = yup.object().shape({
      value: yup
        .string()
        .required('Phone number is required')
        .min(len, `Phone number must be at least ${len} digits`)
        .max(len, `Phone number must be at most ${len} digits`),
      dial_code: yup.string().required('Country code is required'),
      code: yup.string().nullable(),
      name: yup.string().nullable(),
      number_of_digits: yup.string().nullable(),
      key: yup.string().nullable(),
    });

    schema[controlName] = validator;
    return schema;
  }

  // ----------------------------------
  // ✅ validationType fallback → mixed
  // ----------------------------------

  let type = validationType;

  if (!type || !y[type]) {
    type = 'mixed';
  }

  validator = y[type]();

  // ----------------------------------
  // Type specific tweaks
  // ----------------------------------

  if (type === 'number') {
    validator = validator.typeError('Please enter a valid number');
  }

  if (config?.type === 'date' && config?.useMinimumTomorrowValidation) {
    const tomorrow = new Date();
    tomorrow.setHours(0, 0, 0, 0);
    tomorrow.setDate(tomorrow.getDate() + 1);

    validator = validator.min(tomorrow, 'Date cannot be earlier than tomorrow');
  }

  // ----------------------------------
  // Apply validations
  // ----------------------------------

  validations.forEach((validation: any) => {
    const { params = [], type } = validation;

    // parts (min word count) e.g. "xx xx xx"
    if (type === 'parts') {
      const minParts = Number(params?.[0] ?? 3);
      const message = params?.[1] ?? `Must contain at least ${minParts} parts`;

      validator = validator
        .transform((v: any) =>
          typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : v,
        )
        .test('parts', message, (value: any) => {
          // let "required" handle emptiness
          if (value == null || value === '') return true;

          if (typeof value !== 'string') return false;

          const partsCount = value.split(' ').length;
          return partsCount >= minParts;
        });

      return;
    }

    // matchField
    if (type === 'matchField') {
      const [fieldName, message] = params;
      validator = validator.oneOf([yup.ref(fieldName), null], message);
      return;
    }

    // matches (regex)
    if (type === 'matches') {
      const pattern = params[0];

      if (typeof pattern === 'string') {
        try {
          validator = validator.matches(
            new RegExp(pattern),
            ...params.slice(1),
          );
        } catch (err) {
          devLog('Invalid regex:', pattern, err);
        }
      } else if (pattern instanceof RegExp) {
        validator = validator.matches(pattern, ...params.slice(1));
      }
      return;
    }

    // array.of support
    if (type === 'of') {
      const [innerType] = params;

      if (y[innerType]) {
        validator = validator.of(y[innerType]());
      }
      return;
    }

    // default yup validation
    if (validator[type]) {
      validator = validator[type](...(params || []));
    }
  });

  schema[controlName] = validator;
  return schema;
}

// ------------------------------------------------------
// MAIN COMPONENT
// ------------------------------------------------------

const CustomerPortalFormBuilder = (props: FormProps) => {
  const SelectedLanguage = useSelectedLanguage();
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const dispatch = useDispatch();

  // ------------------------------
  // REDUX STATE
  // ------------------------------
  const fieldsDefinition = useSelector(
    (state: SystemReducerStatesType) =>
      state.CustomerPortalFormBuilder[props.formKey]?.controlsFields,
    shallowEqual,
  );

  const fields = useSelector(
    (state: SystemReducerStatesType) =>
      state.CustomerPortalFormBuilder[props.formKey]?.fields,
    shallowEqual,
  );

  const isLoading = useSelector(
    (state: SystemReducerStatesType) =>
      state.CustomerPortalFormBuilder[props.formKey]?.isloading,
    shallowEqual,
  );

  const initialFormValue = useSelector(
    (state: SystemReducerStatesType) =>
      state.CustomerPortalFormBuilder[props.formKey]?.initialFormValue,
    shallowEqual,
  );

  const formValue = useSelector(
    (state: SystemReducerStatesType) =>
      state.CustomerPortalFormBuilder[props.formKey]?.formValue,
    shallowEqual,
  );

  devLog(fields, fieldsDefinition, 'test a 55');

  // ------------------------------
  // LOCAL STATE
  // ------------------------------
  const [langKey, setLangKey] = useState(0);
  const [pressedButton, setPressedButton] = useState<'primary' | 'secondary'>(
    'primary',
  );
  const [phoneLength, setPhoneLength] = useState(12);
  const [InitialValues, setInitialValues] = useState<any>(null);
  const [checkSubmit, setCheckSubmit] = useState(false);

  const pressedButtonRef = useRef<'primary' | 'secondary'>('primary');
  const inputRefs = useRef<{ [key: string]: any }>({});

  const formikRef = props.formikRef || { current: null };

  // ------------------------------
  // LANGUAGE CHANGE
  // ------------------------------
  useLayoutEffect(() => {
    setLangKey(prev => prev + 1);
  }, [SelectedLanguage]);

  // ------------------------------
  // INIT INITIAL VALUES
  // ------------------------------
  const getInitialValues = () => {
    const getEntries = () => {
      if (props.useRowForm) {
        return props.controlsFields?.flatMap((row: any) =>
          row.formControls.map((field: ControlsFields) => [
            field.controlName,
            props.useAsStaticForm
              ? field.defaultValue
              : formValue?.[field.controlName],
          ]),
        );
      }

      return props.controlsFields?.map(field => [
        field.controlName,
        props.useAsStaticForm
          ? field.defaultValue
          : formValue?.[field.controlName],
      ]);
    };
    const values = Object.fromEntries(getEntries());
    setInitialValues(values);
  };

  // ------------------------------
  // INIT FIELDS STATE
  // ------------------------------
  useEffect(() => {
    if (props.useAsStaticForm) {
      dispatch(
        initFieldsState({
          formKey: props.formKey,
          fields: props.controlsFields,
          initialValue: InitialValues,
          useRowForm: props.useRowForm,
        }),
      );
    } else {
      dispatch(
        initFieldsState({
          formKey: props.formKey,
          fields: props.controlsFields,
          useRowForm: props.useRowForm,
        }),
      );
    }

    getInitialValues();
  }, [props.controlsFields, props.formKey]);

  // ------------------------------
  // UPDATE WHEN REDUX INITIAL FORM VALUE CHANGES
  // ------------------------------
  useEffect(() => {
    if (props.useAsStaticForm) {
      setInitialValues(formValue);
    } else {
      setInitialValues(initialFormValue);
    }
  }, [initialFormValue]);

  useLayoutEffect(() => {
    return () => {
      if (props.useAsStaticForm) {
        dispatch(removeForm(props.formKey));
      }
    };
  }, []);
  // ------------------------------
  // YUP SCHEMA
  // ------------------------------
  const yupSchema = Object.entries(fields || {})?.reduce((acc, [, config]) => {
    if (!config?.field) return acc;
    return createYupSchema(acc, config.field);
  }, {});

  const validateSchema =
    Object.keys(fields || {}).length > 0 ? yup.object().shape(yupSchema) : null;

  // ------------------------------------------------------
  // RENDER
  // ------------------------------------------------------


  devLog(fieldsDefinition,'fieldsDefinition !!!!!!!!!!');
  devLog(fields,'fields !!!!!!!!!!');
  

  return (
    <View style={styles.formContainer}>
      {fieldsDefinition && fieldsDefinition.length > 0 && (
        <Formik
          innerRef={formikRef}
          key={props.reRenderKey || langKey}
          initialValues={{ ...InitialValues }}
          enableReinitialize={true}
          validateOnMount={true}
          validationSchema={validateSchema}
          onSubmit={values => {
            setCheckSubmit(prev => !prev);
            const pressed = pressedButtonRef.current;

            if (pressed === 'secondary') {
              props.onSubmitSecondaryButton?.(values, true);
            } else {
              props.onSubmitPrimaryButton?.(values, true);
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
            setFieldTouched,
          }) => (
            <View style={styles.mainContainer}>
              {/* INPUTS */}
              <View
                style={[styles.allInputContainer, props.allInputContainerStyle]}
              >
                <FormFieldsSection
                  checkSubmit={checkSubmit}
                  formikRef={formikRef}
                  setPhoneLength={setPhoneLength}
                  inputRefs={inputRefs}
                  formKey={props.formKey}
                  refComponentId={props.refComponentId}
                  allInputContainerStyle={props.allInputContainerStyle}
                  fieldsDefinition={fieldsDefinition}
                  handleChange={handleChange}
                  values={values}
                  errors={errors}
                  isValid={isValid}
                  touched={touched}
                  setFieldValue={setFieldValue}
                  setFieldTouched={setFieldTouched}
                  useRowForm={props.useRowForm}
                  Attributes={props}
                />
              </View>

              {props.customViewContent ?? null}

              {/* BUTTONS */}
              {props.showSecondaryButton ? (
                <CustomRowView
                  style={[styles.buttonContainer, props.buttonContainerStyle]}
                >
                  {/* Secondary */}
                  <View style={styles.primaryButton}>
                    <PrimaryButton
                      loading={isLoading || props.loadingSecondaryButton}
                      disabled={props.disabledSecondaryButton}
                      style={[
                        styles.button,
                        GlobalStyles.globalButton1,
                        props.styleSecondaryButton,
                      ]}
                      onPress={() => {
                        pressedButtonRef.current = 'secondary';
                        setPressedButton('secondary');

                        if (
                          props.onSubmitSecondaryButton &&
                          props.stopHandleSubmitForSecondaryButton
                        ) {
                          props.onSubmitSecondaryButton(values, isValid);
                        } else {
                          handleSubmit();
                        }
                      }}
                      textStyle={[
                        styles.buttonText,
                        props.styleSecondaryButtonText,
                      ]}
                      name={props.submitBtnLabelSecondaryButton ?? 'Save'}
                    >
                      {props.childrenSecondaryButton}
                    </PrimaryButton>
                  </View>

                  {/* Primary */}
                  {!props.hidePrimaryButton && (
                    <View style={styles.primaryButton}>
                      <PrimaryButton
                        loading={isLoading || props.loadingPrimaryButton}
                        disabled={props.disabledPrimaryButton}
                        style={[
                          styles.button,
                          GlobalStyles.globalButton1,
                          props.stylePrimaryButton,
                        ]}
                        onPress={() => {
                          pressedButtonRef.current = 'primary';
                          setPressedButton('primary');
                          setCheckSubmit(prev => !prev);

                          if (
                            props.onSubmitPrimaryButton &&
                            props.stopHandleSubmitForPrimaryButton
                          ) {
                            props.onSubmitPrimaryButton(values, isValid);
                          } else {
                            handleSubmit();
                          }
                        }}
                        textStyle={[
                          styles.buttonText,
                          props.stylePrimaryButtonText,
                        ]}
                        name={props.submitBtnLabelPrimaryButton ?? 'Save'}
                      >
                        {props.childrenPrimaryButton}
                      </PrimaryButton>
                    </View>
                  )}
                </CustomRowView>
              ) : (
                !props.hidePrimaryButton && (
                  <PrimaryButton
                    loading={isLoading || props.loadingPrimaryButton}
                    disabled={props.disabledPrimaryButton}
                    style={[
                      styles.button,
                      GlobalStyles.globalButton1,
                      props.stylePrimaryButton,
                    ]}
                    onPress={() => {
                      pressedButtonRef.current = 'primary';
                      setPressedButton('primary');
                      setCheckSubmit(prev => !prev);

                      if (
                        props.onSubmitPrimaryButton &&
                        props.stopHandleSubmitForPrimaryButton
                      ) {
                        props.onSubmitPrimaryButton(values, isValid);
                      } else {
                        handleSubmit();
                      }
                    }}
                    textStyle={[
                      styles.buttonText,
                      props.stylePrimaryButtonText,
                    ]}
                    name={props.submitBtnLabelPrimaryButton ?? 'Save'}
                  >
                    {props.childrenPrimaryButton}
                  </PrimaryButton>
                )
              )}
            </View>
          )}
        </Formik>
      )}
    </View>
  );
};

export default CustomerPortalFormBuilder;
