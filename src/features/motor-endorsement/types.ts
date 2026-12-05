// Motor endorsements (Figma "Motor · Endorsements"): my endorsements list +
// 4 request types, each: choose type → changes → review → submitted →
// recalculated (accept / reject) → issued.

export type EndorsementType = 'covers' | 'end_early' | 'period' | 'vehicle';

export type EndorsementStatus =
  | 'calculating' // just submitted, estimate being computed
  | 'underwriting' // under underwriting review
  | 'awaiting_approval' // final premium ready, waiting for the customer
  | 'issued'
  | 'rejected' // customer rejected the final premium
  | 'cancelled';

export type PlanKey = 'liability' | 'liability_plus' | 'comprehensive';
export type UsageKey = 'private' | 'commercial' | 'taxi' | 'rental';
export type EndReason = 'sale' | 'total_loss' | 'insured_elsewhere' | 'export' | 'other';

export type VehicleInfo = {
  plateNumber: string;
  vin: string;
  registrationNumber: string;
  engineNumber: string;
  vehicleType: string;
  makeModel: string;
  bodyType: string;
  color: string;
  fuel: string;
  seats: string;
  engineCc: string;
};

export type EndorsablePolicy = {
  policyNumber: string;
  vehicle: string; // "Toyota Hilux 2019"
  plan: PlanKey;
  usage: UsageKey;
  insuredValue: number;
  annualPremium: number;
  startDate: string; // dd/mm/yyyy
  endDate: string;
  vehicleInfo: VehicleInfo;
  openClaim?: string; // claim number blocking an early end
};

export type UploadedDoc = { uri: string; name: string };

// What a request carries, per type.
export type EndorsementChanges = {
  // covers
  plan?: PlanKey;
  insuredValue?: number;
  usage?: UsageKey;
  // end early
  reason?: EndReason;
  endDate?: string;
  // period
  newEndDate?: string;
  // vehicle
  vehicle?: Partial<VehicleInfo>;
  // all
  effectiveDate?: string;
  documents?: UploadedDoc[];
};

export type Endorsement = {
  number: string; // END-MOT-26-00214
  type: EndorsementType;
  policyNumber: string;
  vehicle: string;
  status: EndorsementStatus;
  requestedAt: string; // dd/mm/yyyy
  submittedAt: string; // dd/mm/yyyy · HH:mm
  estimate: number; // + to pay, − refund
  finalAmount?: number;
  underwritingNote?: string;
  offerValidUntil?: string;
  decidedAt?: string;
  endorsementNumber?: string; // AV-MOT-26-00214 once issued
  effectiveDate?: string;
  changes: EndorsementChanges;
  summary: { label: string; from: string; to: string }[]; // shown in review / details
};
