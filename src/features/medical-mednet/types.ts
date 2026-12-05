export interface MedicalBaseStepProps {
  additionalDetails: MedicalQuotation;
  setAdditionalDetails: (details: any) => void;
  ProductId?: number;
  setIsLoading: (val: boolean) => void;
}

export interface MedicalQuotation {
  personalDetails?: MedicalPersonalInfo;
  insertCommissionRes: any;
  // Backward compatibility (to be removed after migration)
  planDetails?: MedicalPlanDetails;
  policyMembers?: PolicyMember[];
  apiPolicyMembers?: any[];
  pricing?: MedicalPricing;
  declarations?: MedicalDeclarationAnswers;
  contactInfo?: MedicalContactInfo;
  quotationResponse?: any;
  quotationNumber?: string;
  totalPremium?: number;
  policyNumber?: string;
  effectiveDate?: string;
  expiryDate?: string;
  isOtpVerified?: boolean;
  cardId?: string | number | undefined;
  documentId?: string | number | undefined;
  PolicyID?: string | number | undefined;
  [key: string]: any;
}

export interface MedicalPersonalInfo {
  fullName?: string;
  nationalId?: string;
  gender?: string;
  dateOfBirth?: string;
  address?: string;
  email?: string;
  mobileNumber?: any;
  genderLabel?: string;
  height?: string;
  weight?: string;
}



export interface MedicalPlanDetails {
  coverageType?: 'myself' | 'myself_and_family';
  coverageTypeLabel?: string;
  class?: string;
  agent?: string;
  maritalStatus?: string;
  numberOfChildren?: number;
  planType?: string;
  planDescription?: string;
  classLabel?: string;
  maritalStatusLabel?: string;
  planTypeLabel?: string;
}

export interface PolicyMember {
  id: string;
  fullName: string;
  gender: string;
  maritalStatus: string;
  dateOfBirth: string;
  class: string;
  nationalId: string;
  relation: string;
  height?: string;
  weight?: string;
  age?: number;
  isPrimary?: boolean;
}

export interface MedicalPricing {
  totalPremium?: number;
  currency?: string;
  memberBreakdown?: MemberBreakdownItem[];
  coverageType?: string;
}

export interface MemberBreakdownItem {
  name: string;
  role: string;
  age?: number;
  class: string;
  price: number;
}

export interface MedicalDeclarationAnswers {
  previousSolidarityPolicy?: boolean;
  chronicDiseases?: boolean;
  dangerousSports?: boolean;
  hospitalAdmission?: boolean;
  surgeryBefore?: boolean;
  medicallyInsured?: boolean;
  chronicDisease?: boolean;
  scheduledProcedure?: boolean;
}

export interface MedicalContactInfo {
  email?: string;
  phone?: string;
  fullName?: string;
}

export interface MedicalStepProps extends MedicalBaseStepProps {
  backFunc: () => void;
  continueFunc: () => void;
  setStepDesciption?: (text: string) => void;
}
