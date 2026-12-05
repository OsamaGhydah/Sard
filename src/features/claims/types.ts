import type { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';

// ---- Claims (UI on test data, see '@/testData' CLAIMS_TEST_DATA)

export type ClaimStatus = 'review' | 'missingDocs' | 'paid' | 'rejected';

export type ClaimDocType = {
  id: string;
  label: string;
  hint: string; // "Photo or upload from files" / "If any"
  optional?: boolean;
};

// A cover of the policy a claim can be made on.
export type ClaimCover = {
  id: string;
  label: string;
  icon: BrandIconName;
  limitEur: number;
  note: string; // which documents will be asked
  documents: ClaimDocType[];
};

export type ClaimTraveller = {
  id: string;
  fullName: string;
  plan: string; // "Family"
};

export type ClaimCountry = { code: string; name: string };

export type ClaimPolicy = {
  policyNo: string;
  plan: string;
  coverFrom: string; // dd/mm/yyyy
  coverTo: string;
  countries: string[]; // destination country codes, shown first
  travellers: ClaimTraveller[];
  covers: ClaimCover[];
};

export type ClaimAttachment = {
  id: string;
  docTypeId: string;
  name: string;
  sizeKb: number;
  progress: number; // 0..100, 100 = uploaded
};

export type Claim = {
  claimNo: string;
  kind?: 'travel' | 'motor'; // default travel
  // Motor claims: vehicle shown instead of the traveller, place instead of the country.
  vehicle?: string;
  place?: string;
  coverId: string;
  status: ClaimStatus;
  travellerName: string;
  policyNo: string;
  incidentDate: string; // dd/mm/yyyy
  country: string; // name
  amount: number; // MRU
  reference?: string;
  notes?: string;
  attachments: { name: string }[];
  submittedAt: string; // "12/11 14:32"
  docsVerifiedAt?: string;
  decisionExpected?: string; // dd/mm/yyyy
  decisionAt?: string;
  paidAt?: string;
  missingDoc?: { label: string; dueDays: number };
  rejectReason?: string;
  payoutTo: string; // "Bankily 36 •• •• 78"
};

// What the new-claim flow collects.
export type NewClaimData = {
  coverId?: string;
  travellerId?: string;
  incidentDate?: string; // dd/mm/yyyy
  countryCode?: string;
  amount: string; // digits only
  reference: string;
  notes: string;
  attachments: ClaimAttachment[];
  confirmed: boolean;
};
