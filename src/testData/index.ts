// TEST DATA: every placeholder the UI uses until the real APIs are wired,
// in one place so it is easy to edit. Nothing here is sent to a server.
//
//   HOME_TEST_DATA    -> Home sections (contracts, installment, requests)
//   TRAVEL_TEST_DATA  -> travel insurance journey (lists, plans, prefill)
//   CLAIMS_TEST_DATA  -> claims list, details and the new-claim flow
//   MOTOR_TEST_DATA   -> motor issuance journey (prefill, states, codes)
//   MOTOR_CLAIM_TEST_DATA -> motor claim journey (policies, insurers, rules)
//   MOTOR_ENDORSEMENT_TEST_DATA -> motor endorsements (policies, requests, fees)
//   POLICIES_TEST_DATA -> "My policies" tab

import type {
  HomeData,
  HomeSetupStep,
} from '@/features/home/hooks/useHomeData';
import type {
  CoverageAddon,
  CoverageItem,
  PassportData,
  RegistryPerson,
  SavedTravelQuote,
  Traveller,
  TravelJourneyData,
  TravelPlanTypeOption,
  TravelZone,
} from '@/features/travel/types';
import type {
  Claim,
  ClaimCountry,
  ClaimDocType,
  ClaimPolicy,
} from '@/features/claims/types';

// ---------------------------------------------------------------- Home

// Which sample a logged-in user gets.
//   'customer' -> contracts, installment, requests
//   'new'      -> no contracts yet (setup checklist + empty states)
export const HOME_SAMPLE_MODE = 'customer' as 'customer' | 'new';

export const HOME_SETUP_STEPS: HomeSetupStep[] = [
  { key: 'nationalId', label: 'Verify national ID', done: true },
  { key: 'twoFactor', label: 'Enable two-step verification', done: true },
  { key: 'personalInfo', label: 'Complete your personal info', done: false },
  { key: 'firstQuote', label: 'Request your first quote', done: false },
];

export const HOME_TEST_DATA: HomeData = {
  setupSteps: HOME_SETUP_STEPS,
  contracts: [
    {
      id: '1',
      kind: 'motor',
      title: 'Car insurance',
      subtitle: 'Toyota Hilux · Comprehensive',
      policyNo: 'MOT-2026-004517',
      expiryDate: '28/02/2027',
      status: 'active',
    },
    {
      id: '2',
      kind: 'travel',
      title: 'Travel insurance',
      subtitle: 'Schengen · 30 days',
      policyNo: 'TRV/2026/00112',
      expiryDate: '30/11/2026',
      status: 'active',
    },
    {
      id: '3',
      kind: 'medical',
      title: 'Health insurance',
      subtitle: 'Family · 4 members',
      policyNo: 'MED/2025/00930',
      expiryDate: '01/01/2027',
      status: 'active',
    },
  ],
  installment: {
    daysLeft: 11,
    contractLabel: 'Car contract',
    amount: '4,850',
    currency: 'MRU',
  },
  requests: [
    {
      id: 'r1',
      kind: 'claim',
      title: 'Accident claim',
      reference: 'SIN/2026/0192',
      subtitle: 'Inspection tomorrow 10:00',
      status: 'review',
    },
    {
      id: 'r2',
      kind: 'endorsement',
      title: 'Endorsement · Add driver',
      reference: 'MOT-2026-004517',
      subtitle: 'Contract',
      status: 'study',
    },
    {
      id: 'r3',
      kind: 'quote',
      title: 'Quote · Travel insurance',
      reference: '',
      subtitle: 'Valid until 30/11/2026',
      status: 'payable',
    },
  ],
};


// -------------------------------------------------------------- Travel

// Rules per plan (from the design):
//   individual -> 1 traveller
//   family     -> 2 to 8 travellers (holder, spouse, children)
//   visa       -> 1 traveller, Schengen only (other zones disabled)
//   student    -> 1 traveller aged 16 to 35, up to 12 months
//   group      -> 5 travellers or more (opens with 5)
//   business   -> 1 traveller
// priceFactor scales the zone daily rate (estimate in step 1).
const planTypes: TravelPlanTypeOption[] = [
  { id: 'individual', label: 'Individual', hint: 'For one traveller', icon: 'person', minTravellers: 1, maxTravellers: 1, priceFactor: 1, note: 'Individual: one traveller.' },
  { id: 'family', label: 'Family', hint: '2–8 people', icon: 'users', minTravellers: 2, maxTravellers: 8, priceFactor: 1, note: 'Family: 2 to 8 people (the policy holder, spouse and children).' },
  { id: 'visa', label: 'Visa', hint: 'Schengen compliant', icon: 'passport', minTravellers: 1, maxTravellers: 1, priceFactor: 1.01, zones: ['schengen'], note: 'Meets the Schengen visa requirements: 30,000 EUR cover and a certificate for the embassy.' },
  { id: 'student', label: 'Student', hint: 'Up to 12 months', icon: 'student', minTravellers: 1, maxTravellers: 1, minAge: 16, maxAge: 35, priceFactor: 1.1, note: 'Studying abroad · up to 12 months · from 16 to 35 years old.' },
  { id: 'group', label: 'Group', hint: '5+', icon: 'group', minTravellers: 5, maxTravellers: 50, priceFactor: 0.92, note: '5 travellers or more on the same trip · 5 to 15% discount.' },
  { id: 'business', label: 'Business', hint: 'Business trips', icon: 'briefcase', minTravellers: 1, maxTravellers: 1, priceFactor: 1.15, note: 'Business trips · covers equipment breakdown and trip delays.' },
];

// dailyRate: estimated price per traveller per day (MRU).
// 15 days x 2 travellers in Schengen = 2,016 MRU, as in the design.
const zones: TravelZone[] = [
  { id: 'schengen', label: 'Schengen area', hint: 'Europe · 27 countries', dailyRate: 67.2 },
  { id: 'world_ex_us', label: 'World', hint: 'Excluding USA and Canada', dailyRate: 85 },
  { id: 'world', label: 'Whole world', hint: 'Including USA and Canada', dailyRate: 120 },
];

// National registry used by the NID lookups.
//   4410298376 -> policy holder (also traveller 1)
//   4410298377 -> found
//   4410298378 -> found, aged 71 (over the age limit)
//   any other 10 digits -> not found (manual entry)
//   not 10 digits -> invalid format
const registry: RegistryPerson[] = [
  { nid: '4410298376', fullName: 'Sidi Mohamed Ould Ahmed', birthDate: '12/04/1988', gender: 'M', nationality: 'Mauritanian', phone: '+222 36 •• •• 44' },
  { nid: '4410298377', fullName: 'Mariem Mint Abdallah', birthDate: '03/09/1991', gender: 'F', nationality: 'Mauritanian', phone: '+222 36 •• •• 77' },
  { nid: '4410298378', fullName: 'Mohamed Lemine Ould Cheikh', birthDate: '05/02/1955', gender: 'M', nationality: 'Mauritanian', phone: '+222 36 •• •• 78' },
];

// What a passport scan / upload returns, by traveller NID. Anyone else gets
// `expiringPassport` (expires too soon -> shows the 3-months warning).
const passports: Record<string, PassportData> = {
  '4410298376': { passportNo: 'M09346578', passportExpiry: '14/08/2031', fullName: 'Sidi Mohamed Ould Ahmed', birthDate: '12/04/1988', gender: 'M', nationality: 'Mauritanian' },
  '4410298377': { passportNo: 'M98126507', passportExpiry: '22/03/2030', fullName: 'Mariem Mint Abdallah', birthDate: '03/09/1991', gender: 'F', nationality: 'Mauritanian' },
};
const expiringPassport = { passportNo: 'MR8113907', passportExpiry: '28/02/2027' };

// Step 2: base coverage (always included) and optional add-ons.
const coverage: CoverageItem[] = [
  { id: 'delay', label: 'Departure delay', hint: 'Zone: Schengen. Extended cover in every country of the world except the United States, Canada, Japan and Australia.', icon: 'clock' },
  { id: 'luggage', label: 'Lost luggage', hint: 'Zone: Asia', limit: '8,433 MRU', icon: 'luggage' },
  { id: 'injury', label: 'Injury', limit: '28,110 MRU', icon: 'alert_circle' },
];

// price: per traveller, whole trip (MRU). Only the limit is shown.
const addons: CoverageAddon[] = [
  { id: 'medical', label: 'Medical and hospital expenses abroad (emergencies)', limit: '1,686,600 MRU', price: 650, icon: 'plus', tags: [{ text: 'Excess 250 EUR', tone: 'warning' }, { text: 'Schengen countries only', tone: 'neutral' }] },
  { id: 'dental', label: 'Dental care', limit: '28,110 MRU', price: 120, icon: 'shield' },
  { id: 'transport', label: 'Transport or repatriation home after illness or accident', price: 180, icon: 'plane' },
  { id: 'remains', label: 'Repatriation of the remains', price: 90, icon: 'file_text' },
  { id: 'companion', label: 'Return of a family member travelling with the insured', price: 110, icon: 'users' },
  { id: 'family_visit', label: 'Travel of a close family member', limit: '56,220 MRU', price: 150, icon: 'group' },
  { id: 'early_return', label: 'Early return home after the death of a relative', price: 140, icon: 'home' },
];

// Step 5. Bankily payment code: successCode pays, failCode = payment refused
// (insufficient balance), anything else = wrong or expired code.
const payment = {
  methods: [
    { id: 'bankily' as const, label: 'Bankily', hint: 'Pay via B-PAY', letter: 'B', color: '#E8833A' },
    { id: 'masrvi' as const, label: 'Masrvi', hint: 'Masrvi wallet', letter: 'M', color: '#1D9E75' },
    { id: 'card' as const, label: 'Bank card', hint: 'Visa · Mastercard', letter: 'C', color: '#1B3A57' },
  ],
  bankilyPhone: '36 12 34 47',
  merchantCode: '021345',
  successCode: '1234',
  failCode: '0000',
  confirmDelayMs: 1800,
};

// Starting state of the journey (design: 'Initial').
const initial: TravelJourneyData = {
  planType: 'family',
  zoneId: 'schengen',
  departDate: '20/12/2026',
  returnDate: '03/01/2027',
  holder: { nid: '4410298376', birthDate: '12/04/1988', otpStatus: 'idle' },
  holderTravels: false,
  travellers: [],
  addons: [],
};

const toTraveller = (p: RegistryPerson, key: string, isHolder = false): Traveller => ({
  key,
  nid: p.nid,
  status: 'verified',
  fullName: p.fullName,
  birthDate: p.birthDate,
  gender: p.gender,
  nationality: p.nationality,
  isHolder,
  passportNo: passports[p.nid]?.passportNo,
  passportExpiry: passports[p.nid]?.passportExpiry,
  passportSource: 'scan',
});
const verifiedHolder = { ...initial.holder, otpStatus: 'verified' as const, person: registry[0] };

// "Resume a quote". Search by number. The second one is expired.
const savedQuotes: SavedTravelQuote[] = [
  {
    quote: { no: 'TRV-Q-26-04815', validUntil: '04/12/2026' },
    label: 'Family · Schengen · 15 days',
    total: 2035,
    data: {
      ...initial,
      holder: verifiedHolder,
      holderTravels: true,
      travellers: [toTraveller(registry[0], 'q1', true), toTraveller(registry[1], 'q2')],
      addons: ['dental'],
      quote: { no: 'TRV-Q-26-04815', validUntil: '04/12/2026' },
    },
  },
  {
    quote: { no: 'TRV-Q-26-03771', validUntil: '02/11/2026' },
    label: 'Individual · World · 7 days',
    total: 1118,
    data: {
      ...initial,
      planType: 'individual',
      zoneId: 'world_ex_us',
      departDate: '10/12/2026',
      returnDate: '16/12/2026',
      holder: verifiedHolder,
      holderTravels: true,
      travellers: [toTraveller(registry[0], 'q3', true)],
      quote: { no: 'TRV-Q-26-03771', validUntil: '02/11/2026' },
    },
  },
];

export const TRAVEL_TEST_DATA = {
  planTypes,
  zones,
  registry,
  passports,
  expiringPassport,
  coverage,
  addons,
  payment,
  initial,
  savedQuotes,
  otpCode: '123456', // holder OTP; any other code is rejected
  otpAttempts: 3,
  otpResendSeconds: 60,
  lookupDelayMs: 900, // fake network time for lookups / OTP / scan
  maxAge: 70, // older travellers need an agency
  passportMarginMonths: 3, // passport must stay valid this long after the return
  currency: 'MRU',
  fees: 115, // fees and taxes per policy (MRU)
  quoteValidityDays: 30,
  policyNo: 'TRV/2026/00213',
};

// -------------------------------------------------------------- Claims

// Which list a user gets: 'list' -> the 6 claims below, 'empty' -> none.
export const CLAIMS_SAMPLE_MODE = 'list' as 'list' | 'empty';

const medicalDocs: ClaimDocType[] = [
  { id: 'report', label: 'Medical report', hint: 'Take a photo or upload from files' },
  { id: 'invoices', label: 'Treatment invoices', hint: 'Take a photo or upload from files' },
  { id: 'pharmacy', label: 'Pharmacy receipts', hint: 'If any', optional: true },
];

// The traveller's active policy. Cover period 08/11 -> 20/11/2026: dates
// outside it show the "outside the cover period" error.
const claimPolicy: ClaimPolicy = {
  policyNo: 'TRV-P-26-04815',
  plan: 'Family',
  coverFrom: '08/11/2026',
  coverTo: '20/11/2026',
  countries: ['FR', 'ES'],
  travellers: [
    { id: 't1', fullName: 'Sidi Mohamed Ould Ahmed', plan: 'Family' },
    { id: 't2', fullName: 'Mariem Mint Abdallah', plan: 'Family' },
    { id: 't3', fullName: 'Ahmed Ould Sidi Mohamed', plan: 'Family' },
  ],
  covers: [
    { id: 'medical', label: 'Medical expenses', icon: 'plus', limitEur: 30000, note: 'Medical expenses: you will be asked for the medical report and the treatment invoices.', documents: medicalDocs },
    { id: 'luggage', label: 'Lost luggage', icon: 'luggage', limitEur: 500, note: 'Lost luggage: you will be asked for the airline report (PIR) and purchase invoices.', documents: [
      { id: 'pir', label: 'Airline report (PIR)', hint: 'Take a photo or upload from files' },
      { id: 'purchase', label: 'Purchase invoices', hint: 'For the lost items' },
      { id: 'boarding', label: 'Boarding pass', hint: 'If any', optional: true },
    ] },
    { id: 'delay', label: 'Departure delay', icon: 'clock', limitEur: 300, note: 'Departure delay: you will be asked for the airline delay certificate.', documents: [
      { id: 'certificate', label: 'Delay certificate', hint: 'Issued by the airline' },
      { id: 'ticket', label: 'Ticket or boarding pass', hint: 'Take a photo or upload from files' },
    ] },
    { id: 'injury', label: 'Injury', icon: 'alert_circle', limitEur: 15000, note: 'Injury: you will be asked for the medical report and the accident report.', documents: [
      { id: 'report', label: 'Medical report', hint: 'Take a photo or upload from files' },
      { id: 'accident', label: 'Accident report', hint: 'Police or venue report' },
    ] },
    { id: 'dental', label: 'Dental care', icon: 'shield', limitEur: 600, note: 'Dental care: you will be asked for the dentist report and invoices.', documents: [
      { id: 'report', label: 'Dentist report', hint: 'Take a photo or upload from files' },
      { id: 'invoices', label: 'Invoices', hint: 'Take a photo or upload from files' },
    ] },
  ],
};

// Destinations of the policy are listed first.
const claimCountries: ClaimCountry[] = [
  { code: 'FR', name: 'France' },
  { code: 'ES', name: 'Spain' },
  { code: 'MA', name: 'Morocco' },
  { code: 'SN', name: 'Senegal' },
  { code: 'DE', name: 'Germany' },
  { code: 'IT', name: 'Italy' },
  { code: 'BE', name: 'Belgium' },
  { code: 'TR', name: 'Turkey' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'SA', name: 'Saudi Arabia' },
];

// 2 in progress (review + missing documents), 20,500 MRU paid, 1 waiting
// for documents -> the numbers at the top of the list.
const claims: Claim[] = [
  {
    claimNo: 'CLM-26-00142', coverId: 'medical', status: 'review',
    travellerName: 'Sidi Mohamed Ould Ahmed', policyNo: 'TRV-P-26-04815',
    incidentDate: '12/11/2026', country: 'France', amount: 184500,
    reference: 'HOP-PAR-778120', notes: 'Admitted to Saint-Antoine hospital in Paris for acute appendicitis, surgery and one night stay.',
    attachments: [{ name: 'medical_report.pdf' }, { name: 'hospital_invoice.pdf' }, { name: 'IMG_2041.jpg' }],
    submittedAt: '12/11 14:32', docsVerifiedAt: '13/11 09:10', decisionExpected: '17/11/2026',
    payoutTo: 'Bankily 36 •• •• 78',
  },
  {
    claimNo: 'CLM-26-00139', coverId: 'luggage', status: 'missingDocs',
    travellerName: 'Mariem Mint Abdallah', policyNo: 'TRV-P-26-04815',
    incidentDate: '09/11/2026', country: 'France', amount: 32000,
    attachments: [{ name: 'PIR_report.pdf' }],
    submittedAt: '10/11 18:05',
    missingDoc: { label: 'Luggage purchase invoice', dueDays: 7 },
    payoutTo: 'Bankily 36 •• •• 78',
  },
  {
    claimNo: 'CLM-26-00117', coverId: 'delay', status: 'paid',
    travellerName: 'Sidi Mohamed Ould Ahmed', policyNo: 'TRV-P-26-03902',
    incidentDate: '21/09/2026', country: 'Morocco', amount: 8500,
    attachments: [{ name: 'delay_certificate.pdf' }, { name: 'boarding_pass.jpg' }],
    submittedAt: '22/09 10:12', docsVerifiedAt: '22/09 16:40', decisionAt: '24/09/2026', paidAt: '25/09/2026',
    payoutTo: 'Bankily 36 •• •• 78',
  },
  {
    claimNo: 'CLM-26-00098', coverId: 'dental', status: 'paid',
    travellerName: 'Ahmed Ould Sidi Mohamed', policyNo: 'TRV-P-26-03902',
    incidentDate: '14/09/2026', country: 'Spain', amount: 12000,
    attachments: [{ name: 'dentist_report.pdf' }, { name: 'invoice.pdf' }],
    submittedAt: '16/09 09:30', docsVerifiedAt: '16/09 14:00', decisionAt: '19/09/2026', paidAt: '20/09/2026',
    payoutTo: 'Masrvi 36 •• •• 78',
  },
  {
    claimNo: 'CLM-26-00064', coverId: 'delay', status: 'rejected',
    travellerName: 'Sidi Mohamed Ould Ahmed', policyNo: 'TRV-P-26-02271',
    incidentDate: '02/06/2026', country: 'Senegal', amount: 45000,
    attachments: [{ name: 'cancellation.pdf' }],
    submittedAt: '03/06 11:20', docsVerifiedAt: '04/06 10:00', decisionAt: '08/06/2026',
    rejectReason: 'Trip cancellation is not covered by this policy.',
    payoutTo: 'Bankily 36 •• •• 78',
  },
  {
    claimNo: 'CLM-26-00051', coverId: 'injury', status: 'rejected',
    travellerName: 'Mariem Mint Abdallah', policyNo: 'TRV-P-26-02271',
    incidentDate: '28/05/2026', country: 'Senegal', amount: 21000,
    attachments: [{ name: 'medical_report.pdf' }],
    submittedAt: '30/05 08:45', docsVerifiedAt: '31/05 12:30', decisionAt: '03/06/2026',
    rejectReason: 'The incident date is outside the cover period.',
    payoutTo: 'Bankily 36 •• •• 78',
  },
];

export const CLAIMS_TEST_DATA = {
  policy: claimPolicy,
  countries: claimCountries,
  claims,
  eurRate: 44.46, // MRU for 1 EUR (coverage limit bar)
  currency: 'MRU',
  maxFileMb: 10,
  uploadMs: 1600, // fake upload time per file
  submitDelayMs: 1200,
  reviewDays: '3–5',
  payoutTo: 'Bankily 36 •• •• 78',
  nextClaimNo: 143, // new claims: CLM-26-00143, 00144, ...
};

// --------------------------------------------------------------- Motor
// Motor issuance journey (features/motor-issuance). The search step starts
// pre-filled with `initial`; change the national ID's last 2 digits to hit
// each Figma state (see `cases`).

export const MOTOR_TEST_DATA = {
  initial: {
    nationalId: '2210547836',
    registrationNumber: 'NKC-2019-045812',
    plateNumber: '0457 AA 00',
    vin: 'MR0FZ29G801234567',
  },
  // National ID ending -> outcome.
  cases: {
    '99': 'NATIONAL_ID_NOT_FOUND', // A1 · field error under the national ID
    '98': 'NOT_OWNER', // A1 · vehicle registered to someone else
    '97': 'VEHICLE_NOT_FOUND', // A1 · no vehicle for these details
    '96': 'ACTIVE_POLICY', // A3 · vehicle already insured (after OTP)
    '95': 'BANKILY_MISMATCH', // A4 · Bankily phone differs from the registry
    '94': 'OLD_VEHICLE', // A5 · 15-year-old vehicle → Liability package only
    '93': 'UW_ADJUSTED', // A9 · approved with an adjusted premium
    '92': 'UW_MORE_DOCS', // A9 · underwriting asks for more documents
    '91': 'UW_REJECTED', // A9 · underwriting rejects the request
    '90': 'PAY_EXPIRES_FAST', // A10 · payment window of 45 s, to see it expire
  } as Record<string, string>,
  paymentWindowWorkingHours: 48,
  fastPaymentWindowSeconds: 45,
  bankilyFailCode: '9999', // A10 · this B-PAY code makes the payment fail
  bankilyMaxAttempts: 3, // wrong codes before a new code is required
  documentDownloadMs: 900, // fake download time per policy document
  underwritingDelayMs: 2500, // fake time before the decision arrives
  underwriting: {
    adjustedIncrease: 1650, // premium added in the adjusted case
    adjustmentReason: 'Visible damage on the photos (rear bumper and right door).',
    requestedDocuments: [
      { key: 'purchaseProof', label: 'Purchase invoice or customs declaration', hint: 'To confirm the vehicle value' },
    ],
    rejectionReason: 'The vehicle condition on the photos does not meet our underwriting rules.',
  },
  oldVehicle: { makeModel: 'Nissan Sunny', year: 2011, vehicleType: 'Private car', bodyType: 'Sedan', fuel: 'Petrol' },
  bankilyOtherPhone: '+222 46 90 11 02', // what Bankily returns in the mismatch case
  activePolicyExpiry: '31/03/2027',
  otpCode: '123456', // owner OTP; any other code is rejected (3 attempts)
  maskedPhone: '+222 36 •• •• 78',
  otpResendSeconds: 60,
  bankilyCode: '1234', // B-PAY code; any other code is rejected
  photoUploadStepMs: 150, // fake upload: 10 steps of this → ~1.5 s per photo
  vehicle: {
    engineNumber: '2GD-4812376',
    makeModel: 'Toyota Hilux',
    bodyType: 'Double cab',
    color: 'White',
    engineCc: '2393',
    seats: '5',
    vehicleType: 'Pickup (light)',
    fuel: 'Diesel',
    year: 2019,
  },
  owner: {
    fullName: 'Sidi Mohamed Ould Ahmed',
    birthDate: '14/05/1988',
    phone: '+222 36 12 45 78',
    email: 'sidi.ahmed@mail.mr',
    address: 'Tevragh Zeina, Nouakchott',
  },
  plan: { insuredValue: '650,000', newValue: '1,450,000' },
  quoteNumber: 'MTR-Q-26-01284',
  notedDamage: 'Scratch on rear right door',
  policyNumber: 'MOT-2026-004517',
  paymentReference: 'TX-88412',
};

// --------------------------------------------------------- Motor claims
// New motor claim (features/motor-claim). Submitted claims are added to the
// CLAIMS list above, so they show in "My claims".

export const MOTOR_CLAIM_TEST_DATA = {
  policies: [
    {
      policyNumber: 'MOT-2026-004517',
      vehicle: 'Toyota Hilux 2019',
      plateNumber: '0457 AA 00',
      packageName: 'Comprehensive',
      coverFrom: '01/03/2026',
      coverTo: '28/02/2027',
      covers: ['motor_tpl', 'motor_collision'],
    },
    {
      policyNumber: 'MOT-2025-003128',
      vehicle: 'Hyundai Accent 2021',
      plateNumber: '0921 AB 00',
      packageName: 'Liability',
      coverFrom: '15/06/2025',
      coverTo: '14/06/2026', // expired: incidents after this date are refused
      covers: ['motor_tpl'],
    },
  ] as {
    policyNumber: string;
    vehicle: string;
    plateNumber: string;
    packageName: string;
    coverFrom: string;
    coverTo: string;
    covers: ('motor_tpl' | 'motor_collision')[];
  }[],
  owner: { fullName: 'Sidi Mohamed Ould Ahmed', phone: '+222 36 45 12 78' },
  gpsPlace: 'Nouakchott · Tevragh Zeina', // what "current location" returns
  gpsDelayMs: 700,
  insurers: [
    'Société Nationale d’Assurances',
    'Assurances Générales de Mauritanie',
    'NASR Assurances',
    'Alliance Assurances',
    'Atlantique Assurances',
  ],
  nationalities: ['Mauritanian', 'Senegalese', 'Malian', 'Moroccan', 'Algerian', 'Other'],
  lateDeclarationDays: 5, // after this many days, warn about a late declaration
  minDamagePhotos: 2,
  submitDelayMs: 1200,
  decisionDays: 5,
  payoutTo: 'Bankily 36 •• •• 78',
};

// ------------------------------------------------------ Motor endorsements
// My endorsements list + new endorsement requests (features/motor-endorsement).

const hiluxVehicle = {
  plateNumber: '0457 AA 00',
  vin: 'MR0FZ29G801234567',
  registrationNumber: 'NKC-2019-045812',
  engineNumber: '2GD-4812376',
  vehicleType: 'Pickup (light)',
  makeModel: 'Toyota Hilux',
  bodyType: 'Double cab',
  color: 'White',
  fuel: 'Diesel',
  seats: '5',
  engineCc: '2393',
};

export const MOTOR_ENDORSEMENT_TEST_DATA = {
  policies: [
    {
      policyNumber: 'MOT-2026-004517',
      vehicle: 'Toyota Hilux 2019',
      plan: 'comprehensive',
      usage: 'private',
      insuredValue: 650000,
      annualPremium: 18650,
      startDate: '01/03/2026',
      endDate: '28/02/2027',
      vehicleInfo: hiluxVehicle,
    },
    {
      policyNumber: 'MOT-2025-003128',
      vehicle: 'Hyundai Accent 2021',
      plan: 'liability',
      usage: 'private',
      insuredValue: 420000,
      annualPremium: 5850,
      startDate: '10/12/2025',
      endDate: '09/12/2026',
      vehicleInfo: {
        ...hiluxVehicle,
        plateNumber: '0921 AB 00',
        vin: 'KMHCT41DAMU123456',
        registrationNumber: 'NKC-2021-019034',
        engineNumber: 'G4FA-2210931',
        vehicleType: 'Private car',
        makeModel: 'Hyundai Accent',
        bodyType: 'Sedan',
        color: 'Silver',
        fuel: 'Petrol',
        engineCc: '1396',
      },
      // Open claim → "End policy early" is blocked (Figma state 2b).
      openClaim: 'CLM-2026-000873',
    },
  ],
  // Annual premium per plan for private use; usage multiplies it.
  planPrices: { liability: 5850, liability_plus: 11900, comprehensive: 18650 },
  usageMultiplier: { private: 1, commercial: 1.25, taxi: 1.6, rental: 1.45 },
  maxPolicyMonths: 18,
  engineChangeSurchargePct: 8, // engine capacity change (>10%) → +8% on damage premium
  adminFee: 260, // deducted from refunds (covers change)
  cancellationFee: 160, // deducted from early-end refunds
  extensionTariffIncrease: 150, // 2027 tariff added to extensions
  underwritingDelayMs: 4000, // after this, a new request gets its final premium
  offerValidityDays: 7,
  bankilyCode: '1234',
  // Requests already in "My endorsements".
  seed: [
    { number: 'END-MOT-26-00214', type: 'covers', status: 'awaiting_approval', requestedAt: '15/11/2026', estimate: -3900, finalAmount: -3640, note: 'An administration fee of 260 MRU was applied to the endorsement.' },
    { number: 'END-MOT-26-00215', type: 'end_early', status: 'underwriting', requestedAt: '15/11/2026', estimate: -4180 },
    { number: 'END-MOT-26-00216', type: 'period', status: 'awaiting_approval', requestedAt: '15/11/2026', estimate: 4700, finalAmount: 4850, note: 'The 2027 tariff was applied to the extension days.' },
    { number: 'END-MOT-26-00217', type: 'vehicle', status: 'calculating', requestedAt: '15/11/2026', estimate: 850 },
  ] as {
    number: string;
    type: 'covers' | 'end_early' | 'period' | 'vehicle';
    status: 'calculating' | 'underwriting' | 'awaiting_approval';
    requestedAt: string;
    estimate: number;
    finalAmount?: number;
    note?: string;
  }[],
  nextNumber: 218,
};

// ---------------------------------------------------------------- Policies
// "My policies" tab (features/policies). Same policies as the motor claim /
// endorsement data, so the numbers match everywhere.

export const POLICIES_TEST_DATA = {
  expiringSoonDays: 30, // "Expires in N days" under this
  policies: [
    {
      policyNo: 'MOT-2026-004517',
      kind: 'motor',
      title: 'Toyota Hilux 2019',
      subtitle: '0457 AA 00',
      plan: 'Comprehensive',
      startDate: '01/03/2026',
      endDate: '28/02/2027',
      premium: 18650,
    },
    {
      policyNo: 'MOT-2025-003128',
      kind: 'motor',
      title: 'Hyundai Accent 2021',
      subtitle: '0921 AB 00',
      plan: 'Liability',
      startDate: '10/12/2025',
      endDate: '09/12/2026',
      premium: 5850,
    },
    {
      policyNo: 'TRV/2026/00112',
      kind: 'travel',
      title: 'Travel insurance',
      subtitle: 'Schengen · 30 days',
      plan: 'Family',
      startDate: '31/10/2026',
      endDate: '30/11/2026',
      premium: 3480,
    },
    {
      policyNo: 'MED/2025/00930',
      kind: 'medical',
      title: 'Health insurance',
      subtitle: 'Family · 4 members',
      plan: 'Gold',
      startDate: '02/01/2026',
      endDate: '01/01/2027',
      premium: 42000,
    },
    {
      policyNo: 'MOT-2024-001102',
      kind: 'motor',
      title: 'Kia Picanto 2016',
      subtitle: '1138 AC 00',
      plan: 'Liability',
      startDate: '01/01/2025',
      endDate: '31/12/2025',
      premium: 5200,
    },
  ] as {
    policyNo: string;
    kind: 'motor' | 'travel' | 'medical';
    title: string;
    subtitle: string;
    plan: string;
    startDate: string;
    endDate: string;
    premium: number;
  }[],
};
