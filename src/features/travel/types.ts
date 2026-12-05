import type { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';

// ---- New travel journey (UI on test data, see '@/testData') ----

export type TravelOption = { id: string; label: string };

export type TravelPlanType =
  | 'individual'
  | 'family'
  | 'visa'
  | 'student'
  | 'group'
  | 'business';

export type TravelPlanTypeOption = {
  id: TravelPlanType;
  label: string;
  hint: string;
  icon: 'person' | 'users' | 'passport' | 'student' | 'group' | 'briefcase';
  minTravellers: number;
  maxTravellers: number;
  note: string; // shown under the grid when selected
  priceFactor: number; // applied to the zone daily rate
  minAge?: number; // traveller age on the departure date
  maxAge?: number;
  zones?: string[]; // allowed zones (all when missing)
};

export type TravelZone = TravelOption & { hint: string; dailyRate: number };

// Included in the base coverage (step 2). limit: already formatted.
export type CoverageItem = {
  id: string;
  label: string;
  hint?: string;
  limit?: string;
  icon: BrandIconName;
};

export type CoverageTag = { text: string; tone: 'warning' | 'neutral' };

// Optional add-on (step 2). price: per traveller for the whole trip (MRU),
// added to the total; the card shows the coverage limit, not the price.
export type CoverageAddon = {
  id: string;
  label: string;
  limit?: string;
  price: number;
  icon: BrandIconName;
  tags?: CoverageTag[];
};

// A person returned by the national registry (test data for now).
export type RegistryPerson = {
  nid: string;
  fullName: string;
  birthDate: string; // dd/mm/yyyy
  gender: 'M' | 'F';
  nationality: string;
  phone: string; // where the OTP goes
};

// What a passport scan (MRZ) returns.
export type PassportData = {
  passportNo: string;
  passportExpiry: string;
  fullName: string;
  birthDate: string;
  gender: 'M' | 'F';
  nationality: string;
  nid?: string;
};

export type TravellerStatus =
  | 'empty' // NID input
  | 'loading' // registry lookup
  | 'invalid' // bad NID format
  | 'notFound' // not in the registry
  | 'manual' // manual entry form open
  | 'verified';

export type Traveller = {
  key: string;
  nid: string;
  status: TravellerStatus;
  fullName?: string;
  birthDate?: string;
  gender?: 'M' | 'F';
  nationality?: string;
  isHolder?: boolean;
  manual?: boolean; // entered by hand, not from the registry
  passportNo?: string;
  passportExpiry?: string;
  passportSource?: 'scan' | 'upload' | 'manual';
};

export type PolicyHolder = {
  nid: string;
  birthDate: string;
  otpStatus: 'idle' | 'sending' | 'sent' | 'verified';
  person?: RegistryPerson;
};

export type PaymentMethodId = 'bankily' | 'masrvi' | 'card';

export type TravelQuote = {
  no: string;
  validUntil: string; // dd/mm/yyyy
};

export type TravelJourneyData = {
  planType: TravelPlanType;
  zoneId?: string;
  departDate?: string; // dd/mm/yyyy
  returnDate?: string;
  holder: PolicyHolder;
  holderTravels: boolean;
  travellers: Traveller[];
  addons: string[];
  quote?: TravelQuote;
  acceptTerms?: boolean;
  paymentMethod?: PaymentMethodId;
};

// A saved quote (resume screen).
export type SavedTravelQuote = {
  quote: TravelQuote;
  label: string;
  total: number;
  data: TravelJourneyData;
};

// ---- Legacy quotation shape (retrieved quotes, medical file uploads) ----

export interface BaseStepProps {
  additionalDetails: TravelQuotation;
  setAdditionalDetails: (details: any) => void;
  ProductId?: number;
  setIsLoading: (val: boolean) => void;
}



export interface TravelQuotation {
  base?: number;
  price?: number;
  fees?: number;
  tax?: number;
  PolicyDays?: number;
  totalPremium?: number;

  tripDetails?: TripDetails;
  personalInfo?: PersonalInfo;
  personalDetails?: PersonalInfo;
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
  isQuotationCalculated?: boolean;
  activeStep?: number;

  passportExpiryDate?: string;

  idFiles?: FileAttachment[];

  isOtpVerified?: boolean;

  quotationResponse?: QuotationResponse;

  InterestType?: string;

  segmentCode?: string;
  documentId?: number;
  documentNo?: number;

  paymentOrderId?: string;
}

export interface TripDetails {
  coverageType?: string;
  geographicZone?: number;
  nationality?: number;
  /** CRG_CNT_CODE of the selected nationality ("JO", "PS", ...) */
  nationalityCode?: string;

  /** City (GetCityInfo), mandatory and scoped to the selected nationality */
  city?: string;
  cityCode?: string | number;
  cityName?: string;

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
  passportExpiryDate?: string;

  idFiles?: FileAttachment[];

  acceptTerms?: boolean;
  uploadCheck?: string;

  nationalityId?: number;
  nationalityCode?: string;

  city?: string;
  cityCode?: string | number;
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
  side?: string;
  fileName?: string;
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
