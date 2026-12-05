// Public API of the motor-new feature. Import from '@/features/motor-new' only.
export { default as NewMotorScreen } from './screens/NewMotorScreen';
export { default as QuickPricingStep } from './steps/quick-pricing';
export { createStyles as createVehicleDetailsStep3Styles } from './steps/vehicle-details/VehicleDetailsStep3/VehicleDetailsStep3.styles';
export * from './api/motor.api';
export * from './types';
export { default as MotorCoverageIncludesList } from './components/MotorCoverageIncludesList';
export { GetPolicyApi } from './api/jif.api';
export { GetVehicleApi } from './api/jif.api';
