import { TouchableOpacity, View } from 'react-native';
import React, { Fragment, useMemo } from 'react';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import DynamicFormBuilder from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder';
import { useRegisterStep } from '@/features/auth/steps/register/useRegisterStep';
import { RegisterStepOnSubmitPayload } from '@/features/auth/steps/register/RegisterStep.types';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { createStyles as createFormStyles } from '@/features/auth/components/LoginForm/LoginForm.styles';
import { createStepStyles } from '@/features/auth/components/RegisterStepper/RegisterStepper.styles';
import StepTitle from '@/features/auth/components/RegisterStepper/StepTitle';

type Props = {
  onSubmit: (payload: RegisterStepOnSubmitPayload) => void;
  stepBack: () => void;
};

// Register step 1: identity details.
const RegisterStep = ({ onSubmit, stepBack }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const formStyles = useMemo(() => createFormStyles(Colors), [Colors]);
  const styles = useMemo(() => createStepStyles(Colors), [Colors]);

  const { formControls, formikRef, onSubmit: onSubmitForm } = useRegisterStep({
    onSubmit,
  });

  return (
    <Fragment>
      <StepTitle
        title="Let's start with"
        highlight="your identity."
        subtitle="We use your national ID number to verify your identity and link your policies to your account."
      />

      <DynamicFormBuilder
        useAsStaticForm={true}
        controlsFields={formControls}
        formKey={'Registration_Form'}
        formikRef={formikRef}
        onSubmitPrimaryButton={onSubmitForm}
        submitBtnLabelPrimaryButton={'Continue'}
        stylePrimaryButton={formStyles.loginButton}
        formContainerStyle={formStyles.formBuilderContainer}
        mainContainerStyle={formStyles.formBuilderMain}
        allInputContainerStyle={formStyles.formBuilderInputs}
      />

      <View
        style={[styles.footerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
      >
        <TranslatedText style={styles.mutedText}>
          Already have an account?
        </TranslatedText>
        <TouchableOpacity
          onPress={stepBack}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <TranslatedText style={styles.linkText}>Login</TranslatedText>
        </TouchableOpacity>
      </View>
    </Fragment>
  );
};

export default RegisterStep;
