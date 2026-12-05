import { MedicalStepProps } from '@/features/medical-mednet/types';

export interface MethodSelectionStepProps extends MedicalStepProps {
  getDataMethod: number;
  setGetDataMethod: (m: number) => void;
  userData: Record<string, any>;
  setUserData: (d: any) => void;
  goToFormStep: () => void;
}
