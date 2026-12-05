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
import { createStyles } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.styles';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';

import {
  ControlsFields,
  FormProps,
  skipTypes,
} from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';

import { CustomRowView, PrimaryButton } from '@/shared/ui';
import GlobalStyles from '@/shared/theme/globalStyles';
import FormFieldsSection from '@/shared/forms/DynamicFormBuilder/FormFieldsSection';
import { devLog } from '@/shared/utils/logger';
import { initFieldsState } from '@/shared/forms/store/DynamicFormBuilderActions';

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
  // Special: phoneNumber — accept string (API/default) OR object (hydrated)
  // ----------------------------------

  if (config?.type === 'phoneNumber') {
    const len = phoneLength || 0;
    const requiredRule = validations.find((v: any) => v.type === 'required');
    const requiredMsg =
      requiredRule?.params?.[0] || 'Phone number is required';

    const phoneObjectSchema = yup.object().shape({
      value: yup
        .string()
        .required(requiredMsg)
        .min(len, `Phone number must be at least ${len} digits`)
        .max(len, `Phone number must be at most ${len} digits`),
      dial_code: yup.string().required('Country code is required'),
      code: yup.string().nullable(),
      name: yup.string().nullable(),
      number_of_digits: yup.mixed().nullable(),
      key: yup.string().nullable(),
      phoneValue: yup.string().nullable(),
    });

    // API / profile defaultValues often arrive as a full number string
    // (e.g. "962798173467"). PhoneNumberField hydrates that into an object;
    // until then, validate the string so Yup doesn't throw a type error.
    validator = yup.lazy((val: any) => {
      if (typeof val === 'string') {
        let stringSchema = yup.string();
        if (requiredRule) {
          stringSchema = stringSchema.required(requiredMsg);
        }
        return stringSchema.test(
          'phone-digits',
          requiredMsg,
          (v: string | undefined) => {
            if (v == null || v === '') return !requiredRule;
            return /[\d]/.test(v);
          },
        );
      }

      if (val == null || val === '') {
        if (requiredRule) {
          return yup.mixed().required(requiredMsg);
        }
        return yup.mixed().nullable();
      }

      return phoneObjectSchema;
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

const DynamicFormBuilder = (props: FormProps) => {
  const SelectedLanguage = useSelectedLanguage();
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const dispatch = useDispatch();

  // ------------------------------
  // REDUX STATE
  // ------------------------------
  const fieldsDefinition = useSelector(
    (state: SystemReducerStatesType) =>
      state.DynamicFormBuilder[props.formKey]?.controlsFields,
    shallowEqual,
  );

  // Only read `validations` from Redux.
  // This ensures the component (and Yup schema) don't rebuild on every field value/UI change.
  const validationsByControl = useSelector(
    (state: SystemReducerStatesType) => {
      const fieldsState = state.DynamicFormBuilder[props.formKey]?.fields;
      if (!fieldsState) return {};

      return Object.fromEntries(
        Object.entries(fieldsState).map(([controlName, controlState]: any) => [
          controlName,
          controlState?.validations,
        ]),
      );
    },
    shallowEqual,
  );

  const isLoading = useSelector(
    (state: SystemReducerStatesType) =>
      state.DynamicFormBuilder[props.formKey]?.isloading,
    shallowEqual,
  );

  const initialFormValue = useSelector(
    (state: SystemReducerStatesType) =>
      state.DynamicFormBuilder[props.formKey]?.initialFormValue,
    shallowEqual,
  );

  const formValue = useSelector(
    (state: SystemReducerStatesType) =>
      state.DynamicFormBuilder[props.formKey]?.formValue,
    shallowEqual,
  );

  // ------------------------------
  // LOCAL STATE
  // ------------------------------
  const [langKey, setLangKey] = useState(0);
  const [pressedButton, setPressedButton] = useState<'primary' | 'secondary'>(
    'primary',
  );
  const [phoneLength, setPhoneLength] = useState(12);
  const [checkSubmit, setCheckSubmit] = useState(false);
  const initialValuesRef = useRef<any>(null);

  const pressedButtonRef = useRef<'primary' | 'secondary'>('primary');
  const inputRefs = useRef<{ [key: string]: any }>({});

  const formikRef = useMemo(
    () => props.formikRef || { current: null },
    [props.formikRef],
  );

  // ------------------------------
  // LANGUAGE CHANGE
  // ------------------------------
  useLayoutEffect(() => {
    setLangKey(prev => prev + 1);
  }, [SelectedLanguage]);

  // ------------------------------
  // INIT INITIAL VALUES
  // ------------------------------
  /** Build from Redux formValue (used after initFieldsState has run). */
  const buildInitialValues = () => {
    const getEntries = () => {
      if (props.useRowForm) {
        return props.controlsFields?.flatMap((row: any) =>
          row.formControls.map((field: ControlsFields) => [
            field.controlName,
            formValue?.[field.controlName],
          ]),
        );
      }

      return props.controlsFields?.map(field => [
        field.controlName,
        formValue?.[field.controlName],
      ]);
    };

    return Object.fromEntries(getEntries());
  };

  /**
   * Build initial values from controls' defaultValues only.
   * Use on first render so Formik gets correct defaults before Redux has updated
   * (avoids first-open dropdown/field showing empty when modal opens).
   */
  const buildInitialValuesFromControls = (): Record<string, any> => {
    if (!props.controlsFields?.length) return {};
    const getEntries = () => {
      if (props.useRowForm) {
        return (props.controlsFields as any)?.flatMap((row: any) =>
          row.formControls?.map((field: ControlsFields) => [
            field.controlName,
            field.defaultValue ?? '',
          ]) ?? [],
        );
      }
      return props.controlsFields.map((field: ControlsFields) => [
        field.controlName,
        field.defaultValue ?? '',
      ]);
    };
    return Object.fromEntries(getEntries());
  };

  // Resolve initial values: from ref (after effect), or from controls (first render)
  const resolvedInitialValues =
    initialValuesRef.current ||
    buildInitialValuesFromControls() ||
    {};

  // ------------------------------
  // INIT FIELDS STATE
  // ------------------------------
  useEffect(() => {
    dispatch<any>(
      initFieldsState({
        formKey: props.formKey,
        fields: props.controlsFields,
        useRowForm: props.useRowForm,
      }),
    );
    if (!initialValuesRef.current) {
      initialValuesRef.current = buildInitialValuesFromControls();
    }
  }, []);

  // ------------------------------
  // UPDATE WHEN REDUX INITIAL FORM VALUE CHANGES
  // ------------------------------

  useEffect(() => {
    if (!formikRef.current) return;

    const newValues = buildInitialValues();

    formikRef.current.setValues(newValues, false);
  }, [props.controlsFields]);

  // ------------------------------
  // YUP SCHEMA
  // ------------------------------
  const controlsList = useMemo(() => {
    if (!props.controlsFields?.length) return [];

    return props.useRowForm
      ? (props.controlsFields as any)?.flatMap((row: any) => row.formControls) ??
          []
      : (props.controlsFields as any) ?? [];
  }, [props.controlsFields, props.useRowForm]);

  const yupSchema = useMemo(() => {
    const schema: Record<string, any> = {};

    controlsList.forEach((field: any) => {
      if (!field?.controlName) return;

      const validationsFromStore =
        validationsByControl?.[field.controlName] ?? field?.validations ?? [];

      // `createYupSchema` mutates the `validations` array (e.g. email/phone preprocessing),
      // so we must pass a cloned array to avoid mutating Redux state.
      const validationsClone = (Array.isArray(validationsFromStore)
        ? validationsFromStore
        : []
      ).map((v: any) => ({
        ...v,
        params: Array.isArray(v?.params) ? [...v.params] : v?.params,
      }));

      createYupSchema(schema, { ...field, validations: validationsClone }, phoneLength);
    });

    return schema;
  }, [controlsList, validationsByControl, phoneLength]);

  const validateSchema = useMemo(() => {
    return Object.keys(yupSchema).length > 0
      ? yup.object().shape(yupSchema)
      : null;
  }, [yupSchema]);

  // Ensure Formik validates against the latest Yup schema.
  // This prevents "ConvertToOptional" from validating with a stale schema
  // when the Redux update is dispatched before React has re-rendered.
  useEffect(() => {
    if (!formikRef?.current) return;
    if (!validateSchema) return;
    if (!validationsByControl || Object.keys(validationsByControl).length === 0) return;

    formikRef.current.validateForm();
  }, [validateSchema, formikRef, validationsByControl]);

  // ------------------------------------------------------
  // RENDER
  // ------------------------------------------------------
  

  return (
    <View style={[styles.formContainer, props.formContainerStyle]}>
      {fieldsDefinition && fieldsDefinition.length > 0 && (
        <Formik
          innerRef={formikRef}
          key={props.reRenderKey || langKey}
          initialValues={resolvedInitialValues}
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
            <View style={[styles.mainContainer, props.mainContainerStyle]}>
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

export default DynamicFormBuilder;
