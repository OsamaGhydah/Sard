import React from 'react';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { CustomScrollView } from '@/shared/ui';
import { mainpadding } from '@/shared/theme/globalStyles';
import ForgotIdentifyStep from '@/features/auth/steps/forgot-identify/ForgotIdentifyStep';
import NewPasswordStep from '@/features/auth/steps/new-password/NewPasswordStep';
import ResultStep from '@/features/auth/steps/result/ResultStep';
import TwoFactorMethodStep from '@/features/auth/components/TwoFactor/TwoFactorMethodStep';
import TwoFactorCodeStep from '@/features/auth/components/TwoFactor/TwoFactorCodeStep';
import { useForgotPasswordStepper } from '@/features/auth/components/ForgotPasswordStepperV2/useForgotPasswordStepperV2';
import { ForgotPasswordStepsEnum } from '@/features/auth/components/ForgotPasswordStepperV2/ForgotPasswordStepperV2.types';

// Forgot password: identify -> OTP method -> OTP code -> new password -> success.

// Page body inside CustomLayout: side padding, grows to fill the screen.
const scrollContent = { flexGrow: 1, paddingHorizontal: mainpadding };
const ForgotPasswordStepper = ({ navigation }: { navigation: any }) => {
  const {
    activeStep,
    form,
    userInfo,
    isLoading,
    goBack,
    goToLogin,
    handleIdentifySubmit,
    handleSendCodeSubmit,
    handleVerifySubmit,
    handleNewPasswordSubmit,
    resendCode,
  } = useForgotPasswordStepper(navigation);

  const renderStep = () => {
    switch (activeStep) {
      case ForgotPasswordStepsEnum.IDENTIFY:
        return (
          <ForgotIdentifyStep
            onSubmit={handleIdentifySubmit}
            onLogin={goToLogin}
            loading={isLoading}
          />
        );
      case ForgotPasswordStepsEnum.SEND_CODE:
        return (
          <TwoFactorMethodStep
            user={userInfo}
            initialProvider={form.provider || null}
            onContinue={handleSendCodeSubmit}
          />
        );
      case ForgotPasswordStepsEnum.VERIFY_CODE:
        return (
          <TwoFactorCodeStep
            user={userInfo}
            provider={form.provider}
            onVerify={handleVerifySubmit}
            onResend={resendCode}
          />
        );
      case ForgotPasswordStepsEnum.NEW_PASSWORD:
        return (
          <NewPasswordStep
            formKey="Forgot_NewPassword"
            title="Create a"
            highlight="new password."
            subtitle="It must be different from your previous passwords."
            passwordLabel="New password"
            buttonLabel="Save password"
            loading={isLoading}
            onSubmit={handleNewPasswordSubmit}
          />
        );
      case ForgotPasswordStepsEnum.SUCCESS:
        return (
          <ResultStep
            success
            title="Password changed"
            message="You can now sign in with your new password."
            onGoToLogin={goToLogin}
          />
        );
    }
  };

  const isSuccess = activeStep === ForgotPasswordStepsEnum.SUCCESS;

  return (
    <CustomLayout
      headerText={isSuccess ? undefined : 'Reset password'}
      onBack={isSuccess ? undefined : goBack}
    >
      <CustomScrollView contentContainerStyle={scrollContent}>
        {renderStep()}
      </CustomScrollView>
    </CustomLayout>
  );
};

export default ForgotPasswordStepper;
