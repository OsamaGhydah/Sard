import React, { useMemo, useRef } from 'react';
import { TouchableOpacity, View } from 'react-native';
import FormBuilder from '@/shared/forms/FormBuilder/FormBuilder';
import { ControlsFields } from '@/shared/forms/FormBuilder/FormBuilder.types';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { createStyles as createFormStyles } from '@/features/auth/components/LoginForm/LoginForm.styles';
import { createStepStyles } from '@/features/auth/components/RegisterStepper/RegisterStepper.styles';
import StepTitle from '@/features/auth/components/RegisterStepper/StepTitle';

type Props = {
  onSubmit: (username: string) => void;
  onLogin: () => void;
  loading?: boolean;
};

// Forgot password step 1: national ID.
const ForgotIdentifyStep = ({ onSubmit, onLogin, loading }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const formStyles = useMemo(() => createFormStyles(Colors), [Colors]);
  const styles = useMemo(() => createStepStyles(Colors), [Colors]);
  const formikRef = useRef<any>(null);

  const controls: ControlsFields[] = [
    {
      controlName: 'username',
      type: 'text',
      defaultValue: '',
      validationType: 'string',
      validations: [
        { type: 'required', params: ['National ID (NNI) is required'] },
      ],
      placeHolder: 'NNI',
      label: 'National ID number (NNI)',
      keyboardType: 'default',
      icon: 'UserCircleIcon',
      iconDisabled: true,
      iconColor: Colors.textMuted,
      inputContainer: formStyles.inputContainer,
      labelStyle: formStyles.fieldLabel,
    },
  ];

  return (
    <View>
      <View style={[styles.stepBadge, isRTL ? styles.alignEnd : styles.alignStart]}>
        <BrandIcon name="lock" size={24} color={Colors.secondary} />
      </View>
      <StepTitle
        title="Forgot your"
        highlight="password?"
        subtitle="Enter your national ID number and we will send a verification code to the phone number or email linked to your account."
      />
      <FormBuilder
        useAsStaticForm={true}
        formKey={'Forgot_Identify'}
        formikRef={formikRef}
        controlsFields={controls}
        showSecondaryButton={false}
        submitBtnLabelPrimaryButton={'Send verification code'}
        disabledPrimaryButton={loading}
        loadingPrimaryButton={loading}
        stylePrimaryButton={formStyles.loginButton}
        formContainerStyle={formStyles.formBuilderContainer}
        mainContainerStyle={formStyles.formBuilderMain}
        allInputContainerStyle={formStyles.formBuilderInputs}
        onSubmitPrimaryButton={(values: any, isValid: any) => {
          if (isValid) onSubmit(values.username);
        }}
      />
      <View
        style={[styles.footerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
      >
        <TranslatedText style={styles.mutedText}>
          Remembered your password?
        </TranslatedText>
        <TouchableOpacity
          onPress={onLogin}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <TranslatedText style={styles.linkText}>Login</TranslatedText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ForgotIdentifyStep;
