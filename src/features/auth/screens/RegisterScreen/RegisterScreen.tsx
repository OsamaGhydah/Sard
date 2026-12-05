import React from 'react';
import RegisterStepper from '@/features/auth/components/RegisterStepper/RegisterStepper';

// RegisterStepper renders its own CustomLayout (brand variant) (title, back, progress).
const RegisterScreen = ({ navigation }: any) => (
  <RegisterStepper navigation={navigation} />
);

export default RegisterScreen;
