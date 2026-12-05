import { MedicalStepProps } from '@/features/medical-mednet/types';

export interface PlanDetailsStepProps extends MedicalStepProps {}

export interface UsePlanDetailsStepArgs {
  props: PlanDetailsStepProps;
}

export interface UsePlanDetailsStepReturn {
  formKey: string;
  formikRef: React.RefObject<any>;
  formControls: any[];
  // coverageType: 'myself' | 'myself_and_family';
  // setCoverageType: (t: 'myself' | 'myself_and_family') => void;
  extraComponent?: {
    [key: string]: {
      component: React.ComponentType<any>;
    };
  };
  extraFunctions?: {
    onChange?: {
      [key: string]: (val: any) => void;
    };
  };
  onFormSubmit: any;
  onSubmit: (values: any) => void;
}
