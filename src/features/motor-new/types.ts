export interface BaseStepProps {
  additionalDetails:  NewMotorQuotation;
  setAdditionalDetails: (details: any) => void;
  ProductId?: number;
  setIsLoading: (val: boolean) => void;
}

export interface  NewMotorQuotation {
  aiUrl?: string;
  GeneralQuotation?: any;
  PolicyInterests?: any;
  Status?: any;
  base?: number;
  price?: number;
  fees?: number;
  tax?: number;
  PolicyDays?: number;
  totalPremium?: number;

  tripDetails?: TripDetails;
  personalInfo?: PersonalInfo;
  contactInfo?: ContactInfo;

  fillMethod?: string;
  personalViewMode?: string;
  reportCode?: string;
  productCode?: string;

  ClassID?: number;
  PolicyType?: string;
  SumInsured?: number;

  NationalID?: string;
  InsuredName?: string;
  OwnerName?: string;
  InterestName?: string;
  InterestName2?: string;

  BirthDate?: string;
  PolicyPeriod?: number;
  EffectiveDate?: string;
  ExpiryDate?: string;

  QuotationValidity?: number;

  isCartItemAdded?: boolean;
  activeStep?: number;

  passportExpiryDate?: string;

  idFiles?: FileAttachment[];

  isOtpVerified?: boolean;

  quotationResponse?: QuotationResponse;

  InterestType?: string;

  segmentCode?: string;
  documentId?: number;
  documentNo?: number;
}

export interface TripDetails {
  coverageType?: string;
  geographicZone?: number;
  nationality?: number;

  startDate?: string;
  dateOfBirth?: string;
  durationDays?: number;
  returnDate?: string;

  coverageTypeLabel?: string;
  geographicZoneName?: string;
  durationLabel?: string;
}

export interface PersonalInfo {
  fullName?: string;
  nationalId?: string;
  gender?: string;
  nationality?: string;
  dateOfBirth?: string;
  passportNo?: string;

  idFiles?: FileAttachment[];

  acceptTerms?: boolean;
  uploadCheck?: string;

  nationalityId?: number;
  nationalityCode?: string;
}

export interface ContactInfo {
  email?: string;
  phone?: string;
  verificationMethod?: number;
  phoneLocal?: string;
  countryCode?: string;
}

export interface FileAttachment {
  name?: string;
  type?: string;
  size?: number;
  documentType?: string;
  base64?: string;
}

export interface QuotationResponse {
  GeneralQuotation?: GeneralQuotation;
  Status?: QuotationStatus;
}

export interface GeneralQuotation {
  CurrencyCode?: string;
  IssueDate?: string;
  EffectiveDate?: string;
  ExpiryDate?: string;

  InwardPolicyNo?: string;
  OurSharePercentage?: number;
  ExchangeRate?: number;
  Notes?: string;

  AccountedFor?: number;
  InsuredName?: string;
  OpenCoverType?: number;
  CreatedBy?: string;

  Insured?: number;
  InwardCompanyID?: number | null;
  PaymentCycleID?: number;
  ProductID?: number | null;

  ClassID?: number;
  BusinessType?: number;
  PolicyType?: number;
  BranchID?: number;
  CompanyID?: number;

  FiscalYear?: number;
  QuotationDate?: string;
  QuotationExpiryDate?: string;

  InsuredAddress?: string;
  QuotationValidity?: number;

  VoucherDate?: string;
  QuotationType?: number;
  CalculationBase?: number;
  AgentType?: number;

  BranchCurrency?: string;
  BranchExrate?: number;

  DocumentID?: number;
  DocumentNo?: number;

  NetPremium?: number;
  GrossPremium?: number;
  TotalFees?: number;

  CommissionAmount?: number;
  ExcessAmount?: number;
  LiabilityLimit?: number;

  IsDriverAgeLoadingApplied?: boolean;

  PolicyDays?: number;

  PromotionCode?: string;
  AgentID?: number;

  IsPrinted?: number;
  IsCalculated?: number;
  IsReinsured?: number;
  IsConverted?: number;

  SegmentCode?: string;

  // You can expand the rest if you need full strict typing
  [key: string]: any;
}

export interface QuotationStatus {
  StatusCode?: number | string;
  Reason?: string | null;
  StatusDate?: string | null;
}
