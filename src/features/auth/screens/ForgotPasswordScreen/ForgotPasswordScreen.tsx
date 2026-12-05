import React from 'react';
import ForgotPasswordStepper from '@/features/auth/components/ForgotPasswordStepperV2/ForgotPasswordStepperV2';

// The stepper renders its own CustomLayout (brand variant) (title, back).
const ForgotPasswordScreen = ({ navigation }: any) => (
  <ForgotPasswordStepper navigation={navigation} />
);

export default ForgotPasswordScreen;
