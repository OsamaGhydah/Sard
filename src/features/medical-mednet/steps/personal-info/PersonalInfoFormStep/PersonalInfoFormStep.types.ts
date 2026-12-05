import { MedicalStepProps } from '@/features/medical-mednet/types';

export interface PersonalInfoFormStepProps extends MedicalStepProps {
  userData?: Record<string, any>;
  setUserData?: (d: any) => void;
}

export interface UsePersonalInfoFormStepArgs {
  props: PersonalInfoFormStepProps;
}

export interface UsePersonalInfoFormStepReturn {
  formKey: string;
  formikRef: React.RefObject<any>;
  formControls: any[];
  onSubmit: (values: any) => void;
  isLoading: boolean;
}
