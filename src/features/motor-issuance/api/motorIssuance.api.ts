// Issuance API. Every call is MOCKED for now: the backend for the registry
// lookup (ANRPTS / DGTT), underwriting and Bankily payment does not exist yet.
// Keep the signatures; swap the bodies for HttpClient calls when it does.
// Test values (codes, states, sample vehicle/owner) live in MOTOR_TEST_DATA.

import { MOTOR_TEST_DATA as T } from '@/testData';
import { addWorkingHours } from '../hooks/useMotorIssuance';
import {
  BankilyCheck,
  Owner,
  PaymentMethod,
  SearchMethod,
  UnderwritingDecision,
  Vehicle,
} from '../types';

const delay = (ms: number) => new Promise<void>(r => setTimeout(() => r(), ms));

export class IssuanceError extends Error {
  constructor(public code: string, message: string, public details?: Record<string, string>) {
    super(message);
  }
}

// Outcome for a national ID, from its last 2 digits (see MOTOR_TEST_DATA.cases).
const mockCase = (nationalId: string) => T.cases[nationalId.slice(-2)];

export type VehicleLookupRequest = {
  nationalId: string;
  method: SearchMethod;
  registrationNumber?: string;
  plateNumber?: string;
  vin?: string;
};

// A1 → A2: sends an OTP to the phone registered for the national ID.
// Errors: NATIONAL_ID_NOT_FOUND, VEHICLE_NOT_FOUND, NOT_OWNER.
export const requestOwnerOtp = async (req: VehicleLookupRequest) => {
  await delay(800);
  const c = mockCase(req.nationalId);
  if (c === 'NATIONAL_ID_NOT_FOUND' || c === 'NOT_OWNER' || c === 'VEHICLE_NOT_FOUND') {
    throw new IssuanceError(c, c);
  }
  return { maskedPhone: T.maskedPhone, resendSeconds: T.otpResendSeconds };
};

// A2: wrong code → INVALID_OTP.
export const verifyOwnerOtp = async (code: string) => {
  await delay(700);
  if (code !== T.otpCode) throw new IssuanceError('INVALID_OTP', 'Incorrect code');
  return true;
};

// A3: pull vehicle + owner from the registries.
// Error ACTIVE_POLICY: vehicle already has a valid policy → cannot continue.
export const fetchRegistryData = async (
  req: VehicleLookupRequest,
): Promise<{ vehicle: Vehicle; owner: Owner }> => {
  await delay(1800);
  const plateNumber = req.plateNumber || T.initial.plateNumber;
  if (mockCase(req.nationalId) === 'ACTIVE_POLICY') {
    throw new IssuanceError('ACTIVE_POLICY', 'Vehicle already insured', {
      expiryDate: T.activePolicyExpiry,
      plateNumber,
    });
  }
  return {
    vehicle: {
      ...T.vehicle,
      ...(mockCase(req.nationalId) === 'OLD_VEHICLE' ? T.oldVehicle : {}),
      plateNumber,
      vin: req.vin || T.initial.vin,
      registrationNumber: req.registrationNumber || T.initial.registrationNumber,
    },
    owner: { ...T.owner, nationalId: req.nationalId },
  };
};

// A4: check that the Bankily account behind `phone` belongs to the owner.
// Compares name, national ID, phone and birth date with the registry.
export const verifyBankilyAccount = async (owner: Owner, phone: string): Promise<BankilyCheck> => {
  await delay(1000);
  const mismatch = mockCase(owner.nationalId) === 'BANKILY_MISMATCH';
  const bankilyPhone = mismatch ? T.bankilyOtherPhone : phone;
  const norm = (s: string) => s.replace(/\D/g, '').slice(-8);
  return [
    { field: 'fullName', registry: owner.fullName, bankily: owner.fullName, match: true },
    { field: 'nationalId', registry: owner.nationalId, bankily: owner.nationalId, match: true },
    { field: 'phone', registry: phone, bankily: bankilyPhone, match: norm(phone) === norm(bankilyPhone) },
    { field: 'birthDate', registry: owner.birthDate, bankily: owner.birthDate, match: true },
  ];
};

// A7: upload one vehicle photo, reporting progress 0 → 100.
export const uploadVehiclePhoto = async (
  _side: string,
  _uri: string,
  onProgress: (pct: number) => void,
) => {
  for (let pct = 0; pct <= 100; pct += 10) {
    onProgress(pct);
    await delay(T.photoUploadStepMs);
  }
  return true;
};

// A8: submit the draft contract to underwriting.
export const submitToUnderwriting = async () => {
  await delay(1200);
  return { quoteNumber: T.quoteNumber, submittedAt: new Date().toISOString() };
};

// A9: poll the underwriting decision. `premium` is the estimated premium sent
// with the request; `extraDocsSent` is true once requested documents are uploaded.
export const getUnderwritingStatus = async (
  _quoteNumber: string,
  nationalId: string,
  premium: number,
  extraDocsSent: boolean,
): Promise<UnderwritingDecision> => {
  await delay(T.underwritingDelayMs);
  const U = T.underwriting;
  switch (mockCase(nationalId)) {
    case 'UW_ADJUSTED':
      return {
        status: 'approved_adjusted',
        adjustedPremium: premium + U.adjustedIncrease,
        adjustmentReason: U.adjustmentReason,
        notedDamage: T.notedDamage,
      };
    case 'UW_MORE_DOCS':
      return extraDocsSent
        ? { status: 'approved', notedDamage: T.notedDamage }
        : { status: 'more_documents', requestedDocuments: U.requestedDocuments };
    case 'UW_REJECTED':
      return { status: 'rejected', rejectionReason: U.rejectionReason };
  }
  return { status: 'approved', notedDamage: T.notedDamage };
};

// A11: download one policy document (or 'all' as a single zip).
// Mock: waits, then returns a fake local path.
export const downloadPolicyDocument = async (policyNumber: string, documentKey: string) => {
  await delay(T.documentDownloadMs);
  return { path: `${policyNumber}/${documentKey}.pdf` };
};

// A9 → A10: the server sets the payment deadline (48 working hours after approval).
export const getPaymentDeadline = async (nationalId: string): Promise<number> => {
  if (mockCase(nationalId) === 'PAY_EXPIRES_FAST') return Date.now() + T.fastPaymentWindowSeconds * 1000;
  return addWorkingHours(new Date(), T.paymentWindowWorkingHours).getTime();
};

// A10: Bankily B-PAY. Errors: INVALID_PAYMENT_CODE, PAYMENT_FAILED.
export const payPremium = async (_method: PaymentMethod, _phone: string, code: string) => {
  await delay(1500);
  if (code === T.bankilyFailCode) throw new IssuanceError('PAYMENT_FAILED', 'Payment failed');
  if (code !== T.bankilyCode) throw new IssuanceError('INVALID_PAYMENT_CODE', 'Incorrect payment code');
  return { policyNumber: T.policyNumber, paymentReference: T.paymentReference };
};
