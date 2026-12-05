// Motor issuance journey (Figma: "Motor · Issuance journey", A1 → A11).
// Stepper groups the 11 screens into 5 stages.

export enum IssuanceStage {
  VehicleOwner = 1, // A1–A4
  PlanPricing = 2, // A5–A6
  VehicleDocuments = 3, // A7
  Underwriting = 4, // A8–A9
  Payment = 5, // A10
}

export type IssuanceScreen =
  | 'search' // A1 (+ A2 OTP sheet, A3 retrieving overlay)
  | 'review' // A4
  | 'plan' // A5
  | 'guarantees' // A6
  | 'photos' // A7
  | 'underwriting' // A8 → A9
  | 'payment' // A10
  | 'issued'; // A11

export type SearchMethod = 'plate' | 'vin';

export type Vehicle = {
  plateNumber: string;
  vin: string;
  registrationNumber: string; // رقم رخصة السيارة
  engineNumber: string;
  makeModel: string;
  bodyType: string;
  color: string;
  engineCc: string;
  seats: string;
  vehicleType: string;
  fuel: string;
  year: number;
};

export type Owner = {
  nationalId: string;
  fullName: string;
  birthDate: string;
  phone: string;
  email: string;
  address: string;
};

export type DocumentKey = 'nationalId' | 'driverLicense' | 'vehicleRegistration';

export type UploadedFile = { name: string; uri: string };

export type UsageKey = 'private' | 'commercial' | 'taxi' | 'rental' | 'driving_school';

export type Usage = {
  key: UsageKey;
  label: string;
  hint: string;
  icon: 'user_circle' | 'briefcase' | 'car' | 'credit_card' | 'student';
};

export type PackageId = 1 | 2 | 3 | 4;

export type Package = {
  id: PackageId;
  name: string;
  tagline: string;
  includes: string[];
  annualPremium: number;
  requiresPhotos: boolean;
  maxVehicleAge?: number;
  mostPopular?: boolean;
};

export type Guarantee = {
  key: string;
  group: 'vehicle' | 'people';
  code: string; // short code on contracts, e.g. DC = collision damage
  name: string;
  description: string;
  deductibleLabel: string; // "10% of each claim" / "No deductible"
  options: number[];
  min: number;
  max: number;
  defaultAmount: number;
  ratePerUnit: number; // premium added per 1 MRU of cover
};

export type PhotoSide = 'front' | 'back' | 'right' | 'left';

export type UnderwritingStatus =
  | 'pending'
  | 'approved'
  | 'approved_adjusted'
  | 'more_documents'
  | 'rejected';

// A4 · Bankily account check against the national registry.
export type BankilyCheckField = 'fullName' | 'nationalId' | 'phone' | 'birthDate';
export type BankilyCheck = {
  field: BankilyCheckField;
  registry: string;
  bankily: string;
  match: boolean;
}[];

export type PaymentMethod ='bankily' | 'masrvi' | 'card';

export type IssuanceState = {
  screen: IssuanceScreen;

  // A1
  searchMethod: SearchMethod;
  nationalId: string;
  registrationNumber: string;
  plateNumber: string;
  vin: string;

  // A3 / A4
  vehicle?: Vehicle;
  owner?: Owner;
  // Values as returned by the registries, to flag what the user edited.
  registry?: { vehicle: Vehicle; owner: Owner };
  isMainDriver: boolean;
  bankilyPhone: string;
  bankilyVerified: boolean;
  documents: Partial<Record<DocumentKey, UploadedFile>>;

  // A5
  usage: UsageKey;
  startDate: string; // dd/mm/yyyy
  insuredValue: string;
  newValue: string;
  packageId?: PackageId;

  // A6
  guaranteeAmounts: Record<string, number>;

  // A7
  photos: Partial<Record<PhotoSide, UploadedFile>>;

  // A8 / A9
  quoteNumber?: string;
  submittedAt?: string; // ISO
  underwritingStatus?: UnderwritingStatus;
  underwriting?: UnderwritingDecision;
  extraDocuments: Record<string, UploadedFile>; // A9 · documents asked by underwriting
  acceptedTerms: boolean;
  acceptedDebit: boolean;

  // A10 / A11
  paymentMethod: PaymentMethod;
  paymentDeadline?: number; // epoch ms
  policyNumber?: string;
  paymentReference?: string;
};

// A9 · underwriting result.
export type RequestedDocument = { key: string; label: string; hint: string };

export type UnderwritingDecision = {
  status: UnderwritingStatus;
  adjustedPremium?: number;
  adjustmentReason?: string;
  notedDamage?: string;
  requestedDocuments?: RequestedDocument[];
  rejectionReason?: string;
};
