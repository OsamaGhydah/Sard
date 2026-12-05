import React, { useEffect } from 'react';
import { View } from 'react-native';
import LoginForm from '@/features/auth/components/LoginForm/LoginForm';
import { useLoginForm } from '@/features/auth/components/LoginForm/useLoginForm';
import TwoFactorMethodStep from '@/features/auth/components/TwoFactor/TwoFactorMethodStep';
import TwoFactorCodeStep from '@/features/auth/components/TwoFactor/TwoFactorCodeStep';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { CustomScrollView } from '@/shared/ui';
import { mainpadding } from '@/shared/theme/globalStyles';
import { heightPercentage } from '@/shared/utils/dimensions';
import { Loader } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { useLogin } from '@/features/auth/components/Login/useLogin';

// Login is a 3-step flow on one screen:
//   credentials -> (two-factor only) method -> code
// Social logins (Google / Facebook / Apple) are still in useLogin but are
// not part of the new design, so they are not rendered here.

// Page body inside CustomLayout: side padding, grows to fill the screen.
const scrollContent = { flexGrow: 1, paddingHorizontal: mainpadding };
const Login = () => {
  const {
    isloading,
    checkFingerPrint,
    loadBiometricAvailability,
    loading,
    isFingerPrintAvailable,
  } = useLogin();

  const form = useLoginForm();
  const { step, goBackStep, retrivedDataOTP, provider } = form;
  const isTwoFactor = step !== 'credentials';

  useEffect(() => {
    loadBiometricAvailability();
  }, [loadBiometricAvailability]);

  const Colors = useColors();

  return (
    <CustomLayout
      headerText={isTwoFactor ? 'Two-step verification' : undefined}
      onBack={isTwoFactor ? goBackStep : undefined}
    >
      <CustomScrollView contentContainerStyle={scrollContent}>
        {/* Kept mounted (just hidden) so the typed ID and password survive
          going back from the two-factor steps. */}
        <View style={isTwoFactor ? { display: 'none' } : undefined}>
          <LoginForm
            form={form}
            isFingerPrintAvailable={isFingerPrintAvailable}
            checkFingerPrint={checkFingerPrint}
          />
        </View>

        {step === 'method' && (
          <TwoFactorMethodStep
            user={retrivedDataOTP}
            initialProvider={provider}
            onContinue={form.sendTwoFactorCode}
          />
        )}

        {step === 'code' && (
          <TwoFactorCodeStep
            user={retrivedDataOTP}
            provider={provider}
            onVerify={form.verifyTwoFactorCode}
            onResend={form.resendTwoFactorCode}
          />
        )}

        <Loader
          height={heightPercentage(100)}
          color={Colors.ternary}
          loading={loading || isloading}
          opacity={0.2}
        />
      </CustomScrollView>
    </CustomLayout>
  );
};

export default Login;
