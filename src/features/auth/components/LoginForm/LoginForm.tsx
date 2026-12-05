import React, { useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { Checkbox, CustomRowView, PrimaryButton } from '@/shared/ui';
import FormBuilder from '@/shared/forms/FormBuilder/FormBuilder';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { useLoginForm } from '@/features/auth/components/LoginForm/useLoginForm';
import useRTLDirection from '@/shared/hooks/useRTL';
import { iconSize, textSize } from '@/shared/theme/globalStyles';

export type PropsType = {
  // State and handlers from useLoginForm, owned by the parent (Login).
  form: ReturnType<typeof useLoginForm>;
  checkFingerPrint?: Function;
  isFingerPrintAvailable?: boolean;
};

const LoginForm = (props: PropsType) => {
  const {
    styles,
    isloading,
    formControls,
    onSubmit,
    navigateToForgotPassword,
    navigateToRegister,
    loginGuest,
    Colors,
    extraFunctions,
  } = props.form;

  const isRTL = useRTLDirection();

  // UI only for now: the login flow does not read this value yet.
  const [rememberMe, setRememberMe] = useState(false);

  return (
    <View style={styles.formContainer}>
      <View style={styles.titleSection}>
        <TranslatedText style={[styles.title, isRTL && styles.textRTL]}>
          Welcome back
        </TranslatedText>
        <TranslatedText style={[styles.subtitle, isRTL && styles.textRTL]}>
          Sign in with your national ID and password
        </TranslatedText>
      </View>

      <FormBuilder
        disabledPrimaryButton={isloading}
        controlsFields={formControls}
        onSubmitPrimaryButton={onSubmit}
        submitBtnLabelPrimaryButton={'Login'}
        showSecondaryButton={false}
        stylePrimaryButton={styles.loginButton}
        formContainerStyle={styles.formBuilderContainer}
        mainContainerStyle={styles.formBuilderMain}
        allInputContainerStyle={styles.formBuilderInputs}
        useHalfScreenModalForPhoneNumber={true}
        customViewContent={
          <View
            style={[
              styles.optionsRow,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
            ]}
          >
            <View style={styles.checkboxWrapper}>
            <Checkbox
              inputName="rememberMe"
              title="Remember me"
              checked={rememberMe}
              onPress={(val: boolean) => setRememberMe(val)}
              variant="circle"
              checkBoxColor={Colors.secondary}
              uncheckedColor={Colors.textMuted}
              textColor={Colors.primary}
              textSize={textSize}
            />
            </View>
            <TouchableOpacity onPress={navigateToForgotPassword}>
              <TranslatedText style={styles.linkText}>
                Forgot password?
              </TranslatedText>
            </TouchableOpacity>
          </View>
        }
        formKey={'Login Form'}
        useAsStaticForm={true}
        extraFunctions={extraFunctions}
      />

      {props.isFingerPrintAvailable && (
        <>
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <TranslatedText style={styles.dividerText}>or</TranslatedText>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.biometricButton}
            disabled={isloading}
            onPress={() => props.checkFingerPrint?.()}
          >
            <BrandIcon name="fingerprint" size={iconSize} color={Colors.primary} />
            <TranslatedText style={styles.biometricText}>
              Login with fingerprint / Face ID
            </TranslatedText>
          </TouchableOpacity>
        </>
      )}

      <PrimaryButton
        disabled={isloading}
        style={styles.registerButton}
        onPress={navigateToRegister}
      >
        <CustomRowView>
          <TranslatedText style={styles.mutedText}>
            Dont have an account ?
          </TranslatedText>
          <TranslatedText style={styles.linkText}> Register now</TranslatedText>
        </CustomRowView>
      </PrimaryButton>

      <TouchableOpacity
        style={styles.guestButton}
        disabled={isloading}
        onPress={loginGuest}
      >
        <TranslatedText style={styles.guestText}>Continue as guest</TranslatedText>
      </TouchableOpacity>
    </View>
  );
};

export default LoginForm;
