import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useSelector } from 'react-redux';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { CustomScrollView } from '@/shared/ui';
import { mainpadding } from '@/shared/theme/globalStyles';
import { Loader } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { heightPercentage } from '@/shared/utils/dimensions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import RegisterStep from '@/features/auth/steps/register/RegisterStep';
import NewPasswordStep from '@/features/auth/steps/new-password/NewPasswordStep';
import ResultStep from '@/features/auth/steps/result/ResultStep';
import TwoFactorMethodStep from '@/features/auth/components/TwoFactor/TwoFactorMethodStep';
import TwoFactorCodeStep from '@/features/auth/components/TwoFactor/TwoFactorCodeStep';
import { UseRegisterStepper } from '@/features/auth/components/RegisterStepper/useRegisterStepper';
import {
  REGISTER_PROGRESS,
  REGISTER_SEGMENTS,
  RegisterStepsEnum,
} from '@/features/auth/components/RegisterStepper/RegisterSteps.enum';
import { RegisterTypeEnum } from '@/features/auth/components/RegisterType/RegisterType.types';
import { createStepStyles } from './RegisterStepper.styles';

type Props = {
  navigation: any;
};

// Registration: 6 steps shown as 3 on the progress bar
// (Identity | Verification: method + code | Password: password + result).

// Page body inside CustomLayout: side padding, grows to fill the screen.
const scrollContent = { flexGrow: 1, paddingHorizontal: mainpadding };
const RegisterStepper = ({ navigation }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStepStyles(Colors), [Colors]);

  const isRegistering = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isRegistering,
  );
  const isLoading = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isloading,
  );

  const registerType = RegisterTypeEnum.Individual;

  const {
    activeStep,
    formOTP,
    userInfo,
    failMessage,
    goBack,
    goToLogin,
    handleRegisterStepSubmit,
    handleSendCodeStepSubmit,
    handleVerifyStepSubmit,
    handlePasswordSubmit,
    retryPassword,
    resendCode,
  } = UseRegisterStepper({ navigation, registerType });

  const step = activeStep as RegisterStepsEnum;
  const { segment, label } = REGISTER_PROGRESS[step];
  const isResult =
    step === RegisterStepsEnum.SUCCESS || step === RegisterStepsEnum.FAIL;

  const renderStep = () => {
    switch (step) {
      case RegisterStepsEnum.REGISTER:
        return (
          <RegisterStep
            stepBack={goToLogin}
            onSubmit={handleRegisterStepSubmit}
          />
        );
      case RegisterStepsEnum.SEND_CODE:
        return (
          <TwoFactorMethodStep
            user={userInfo}
            initialProvider={formOTP.provider || null}
            onContinue={handleSendCodeStepSubmit}
          />
        );
      case RegisterStepsEnum.VERIFY_CODE:
        return (
          <TwoFactorCodeStep
            user={userInfo}
            provider={formOTP.provider}
            onVerify={handleVerifyStepSubmit}
            onResend={resendCode}
          />
        );
      case RegisterStepsEnum.PASSWORD:
        return (
          <NewPasswordStep
            formKey="Register_Password"
            title="Secure"
            highlight="your account."
            subtitle="Choose a strong password you will use to sign in."
            buttonLabel="Create account"
            loading={isRegistering}
            onSubmit={handlePasswordSubmit}
          />
        );
      case RegisterStepsEnum.SUCCESS:
        return (
          <ResultStep
            success
            title="Account created"
            message="Your account is ready. Sign in with your national ID and the password you just chose."
            onGoToLogin={goToLogin}
          />
        );
      case RegisterStepsEnum.FAIL:
        return (
          <ResultStep
            success={false}
            title="Registration failed"
            message={
              failMessage ||
              'Something went wrong while creating your account. Please try again.'
            }
            onGoToLogin={goToLogin}
            onRetry={retryPassword}
          />
        );
    }
  };

  return (
    <CustomLayout
      headerText="Create account"
      onBack={step === RegisterStepsEnum.SUCCESS ? undefined : goBack}
    >
      <CustomScrollView contentContainerStyle={scrollContent}>
        {!isResult && (
          <View>
            <View
              style={[
                styles.progress,
                { flexDirection: isRTL ? 'row-reverse' : 'row' },
              ]}
            >
              {Array.from({ length: REGISTER_SEGMENTS }, (_, i) => (
                <View
                  key={i}
                  style={[styles.segment, i < segment && styles.segmentActive]}
                />
              ))}
            </View>
            <TranslatedText
              style={[
                styles.stepLabel,
                isRTL ? styles.textRTL : styles.textLTR,
              ]}
            >
              {`Step ${segment} of ${REGISTER_SEGMENTS} · ${label}`}
            </TranslatedText>
          </View>
        )}

        {renderStep()}

        <Loader
          height={heightPercentage(100)}
          color={Colors.ternary}
          loading={isLoading || isRegistering}
          opacity={0.2}
        />
      </CustomScrollView>
    </CustomLayout>
  );
};

export default RegisterStepper;
