import { BaseStepProps } from '@/features/motor-new/types';
import { createStyles } from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep3/VehicleDetailsStep3.styles';

export interface StepProps extends BaseStepProps {
  setStepDesciption?: (text: string) => void;
  continueFunc: () => void;

  backFunc?: any;
  getDataMethod?: any;
  setGetDataMethod?: any;
  setIsLoading: any;
  additionalDetails: any;
  setAdditionalDetails: any;
  userData?: any;
  setUserData?: any;
  /** Return to vehicle entry step to change details shown in specifications. */
  editVehicleDetails?: () => void;
}

export type UseTripDetailsArgs = {
  props: StepProps;
  onClose?: () => void;
};

export type UseTripDetailsReturn = {
  onSubmit: () => void;
  onFormSubmit: (value: any, isValed: boolean) => void;
  formKey: string;
  formControls: any[];
  formRef: any;
  extraFunctions: any;

  styles: ReturnType<typeof createStyles>;
  isRTL: boolean;
  showEditModal: boolean;
  setShowEditModal: React.Dispatch<React.SetStateAction<boolean>>;
  showRejectedModal: boolean;
  setShowRejectedModal: React.Dispatch<React.SetStateAction<boolean>>;
  displayValue: (v: string | number | null | undefined) => string;
  buildPlate: (d: Record<string, any>) => string;

  plate: string;
  registration: string;
  chassis: string;
  engine: string;
  owner: string;
  color: string;
  usage: string;
  seats: string;
  type: string;
  make: string;
  body: string;
  fuel: string;
  expiryDate: string;
  effectiveDate: string;
  sumInsuredText: string;
  onSumInsuredChange: (text: string) => void;
  onSumInsuredBlur: () => void;
  sumInsuredError: string;
};
