// Fake travel services backed by '@/testData'. Same shape the real API calls
// will have, so swapping them only touches this file.
import { TRAVEL_TEST_DATA } from '@/testData';
import type {
  PassportData,
  RegistryPerson,
  SavedTravelQuote,
  TravelQuote,
} from '@/features/travel/types';
import { addDays, formatDate } from '@/features/travel/utils/travelDates';

const wait = (ms = TRAVEL_TEST_DATA.lookupDelayMs) =>
  new Promise<void>(r => setTimeout(r, ms));

export const isValidNid = (nid: string) => /^\d{10}$/.test(nid);

// ---- National registry

// null = not in the registry.
export const lookupNid = async (nid: string): Promise<RegistryPerson | null> => {
  await wait();
  return TRAVEL_TEST_DATA.registry.find(p => p.nid === nid) ?? null;
};

// Sends the OTP to the phone on file for this NID + birth date.
export const sendHolderOtp = async (nid: string, birthDate: string) => {
  await wait();
  const person = TRAVEL_TEST_DATA.registry.find(p => p.nid === nid);
  if (!person) return { ok: false as const, error: 'National ID not found' };
  if (person.birthDate !== birthDate)
    return { ok: false as const, error: 'Birth date does not match the national ID' };
  return { ok: true as const, person };
};

export const verifyHolderOtp = async (code: string) => {
  await wait();
  return code === TRAVEL_TEST_DATA.otpCode;
};

// ---- Passport (scan with the camera or a photo from the gallery)

export const readPassport = async (nid: string): Promise<PassportData> => {
  await wait(TRAVEL_TEST_DATA.lookupDelayMs * 2);
  const known = TRAVEL_TEST_DATA.passports[nid];
  if (known) return known;
  const person = TRAVEL_TEST_DATA.registry.find(p => p.nid === nid);
  return {
    fullName: person?.fullName ?? '',
    birthDate: person?.birthDate ?? '',
    gender: person?.gender ?? 'M',
    nationality: person?.nationality ?? 'Mauritanian',
    ...TRAVEL_TEST_DATA.expiringPassport,
  };
};

// ---- Quotes

export const createQuote = async (): Promise<TravelQuote> => {
  await wait();
  const n = Math.floor(10000 + Math.random() * 89999);
  return {
    no: `TRV-Q-26-${String(n).padStart(5, '0')}`,
    validUntil: formatDate(addDays(new Date(), TRAVEL_TEST_DATA.quoteValidityDays)),
  };
};

export const findQuote = async (no: string): Promise<SavedTravelQuote | null> => {
  await wait();
  const q = no.trim().toUpperCase();
  return TRAVEL_TEST_DATA.savedQuotes.find(s => s.quote.no === q) ?? null;
};

// ---- Payment

export type PaymentResult = 'paid' | 'wrongCode' | 'failed';

// Reference of a payment attempt (shown in the dialog and the error).
let attempt = 480;
export const newPaymentRef = () => `PAY-26-${String(++attempt).padStart(6, '0')}`;

export const payWithBankily = async (code: string): Promise<PaymentResult> => {
  const p = TRAVEL_TEST_DATA.payment;
  await wait(p.confirmDelayMs);
  if (code === p.successCode) return 'paid';
  if (code === p.failCode) return 'failed';
  return 'wrongCode';
};

// Masrvi / card open the provider page in the real app; here they succeed.
export const payWithProvider = async (): Promise<PaymentResult> => {
  await wait(TRAVEL_TEST_DATA.payment.confirmDelayMs);
  return 'paid';
};
