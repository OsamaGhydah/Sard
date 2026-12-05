import React, { useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import FormBuilder from '@/shared/forms/FormBuilder/FormBuilder';
import { ControlsFields } from '@/shared/forms/FormBuilder/FormBuilder.types';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { createStyles as createFormStyles } from '@/features/auth/components/LoginForm/LoginForm.styles';
import StepTitle from '@/features/auth/components/RegisterStepper/StepTitle';
import { PASSWORD_RULES, passwordStrength } from './passwordRules';
import { createStyles } from './NewPasswordStep.styles';

type Props = {
  title: string;
  highlight?: string;
  subtitle?: string;
  passwordLabel?: string;
  buttonLabel: string;
  formKey: string;
  loading?: boolean;
  onSubmit: (password: string, confirmPassword: string) => void;
};

// New password + confirm, with a strength bar and the rules checklist.
// Used by registration (step 4) and forgot password (step 4).
const NewPasswordStep = (props: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const formStyles = useMemo(() => createFormStyles(Colors), [Colors]);
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const formikRef = useRef<any>(null);
  const [password, setPassword] = useState('');

  const strength = passwordStrength(password);
  const row = { flexDirection: isRTL ? 'row-reverse' : 'row' } as const;
  const align = isRTL ? styles.textRTL : styles.textLTR;

  const field = {
    inputContainer: formStyles.inputContainer,
    labelStyle: formStyles.fieldLabel,
    iconColor: Colors.textMuted,
  };

  const formControls: ControlsFields[] = [
    {
      controlName: 'password',
      type: 'password',
      defaultValue: '',
      validationType: 'string',
      validations: [
        { type: 'required', params: ['Password Required'] },
        ...PASSWORD_RULES.map(r => r.validation),
      ],
      placeHolder: 'Password',
      label: props.passwordLabel ?? 'Password',
      ...field,
    },
    {
      controlName: 'confirmPassword',
      type: 'password',
      defaultValue: '',
      validationType: 'string',
      validations: [
        { type: 'required', params: ['Confirm Password Required'] },
        { type: 'matchField', params: ['password', 'Passwords must match'] },
      ],
      placeHolder: 'Confirm Password',
      label: 'Confirm password',
      ...field,
    },
  ];

  // Strength + checklist, shown under the fields.
  const passwordHints = (
    <View style={styles.hints}>
      <View style={[styles.strengthBar, row]}>
        {PASSWORD_RULES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.strengthSegment,
              i < strength.score && {
                backgroundColor:
                  strength.score <= 1
                    ? Colors.error
                    : strength.score === 2
                    ? Colors.orange
                    : Colors.success,
              },
            ]}
          />
        ))}
      </View>
      {!!password && (
        <Text style={[styles.strengthText, align]}>
          <TranslatedText style={styles.strengthText}>Password strength:</TranslatedText>{' '}
          <TranslatedText style={styles.strengthText}>{strength.label}</TranslatedText>
        </Text>
      )}

      <View style={styles.rules}>
        {PASSWORD_RULES.map(rule => {
          const ok = rule.test(password);
          return (
            <View key={rule.label} style={[styles.rule, row]}>
              <BrandIcon
                name={ok ? 'check_circle' : 'circle'}
                size={16}
                color={ok ? Colors.success : Colors.textMuted}
              />
              <TranslatedText style={[styles.ruleText, align]}>
                {rule.label}
              </TranslatedText>
            </View>
          );
        })}
      </View>
    </View>
  );

  return (
    <View>
      <StepTitle
        title={props.title}
        highlight={props.highlight}
        subtitle={props.subtitle}
      />
      <FormBuilder
        useAsStaticForm={true}
        formKey={props.formKey}
        formikRef={formikRef}
        controlsFields={formControls}
        showSecondaryButton={false}
        submitBtnLabelPrimaryButton={props.buttonLabel}
        disabledPrimaryButton={props.loading}
        loadingPrimaryButton={props.loading}
        stylePrimaryButton={formStyles.loginButton}
        formContainerStyle={formStyles.formBuilderContainer}
        mainContainerStyle={formStyles.formBuilderMain}
        allInputContainerStyle={formStyles.formBuilderInputs}
        extraFunctions={{ onChange: { password: setPassword } }}
        customViewContent={passwordHints}
        onSubmitPrimaryButton={(values: any, isValid: any) => {
          if (isValid) props.onSubmit(values.password, values.confirmPassword);
        }}
      />
    </View>
  );
};

export default NewPasswordStep;
