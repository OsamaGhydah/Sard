// Endorsement API. MOCKED on MOTOR_ENDORSEMENT_TEST_DATA until the service exists.
// The list lives in memory: new requests show up until the app restarts.
import { MOTOR_ENDORSEMENT_TEST_DATA as T } from '@/testData';
import { Endorsement, EndorsablePolicy, EndorsementChanges, EndorsementType } from '../types';
import { fmtDate } from '../logic/pricing';

const delay = (ms: number) => new Promise<void>(r => setTimeout(() => r(), ms));
const pad = (n: number) => String(n).padStart(2, '0');
const stamp = (d = new Date()) => `${fmtDate(d)} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
const inDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return fmtDate(d);
};

export class EndorsementError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

const policies = T.policies as unknown as EndorsablePolicy[];
const main = policies[0];

let store: Endorsement[] = T.seed.map(s => ({
  number: s.number,
  type: s.type,
  policyNumber: main.policyNumber,
  vehicle: main.vehicle,
  status: s.status,
  requestedAt: s.requestedAt,
  submittedAt: `${s.requestedAt} · 11:20`,
  estimate: s.estimate,
  finalAmount: s.finalAmount,
  underwritingNote: s.note,
  offerValidUntil: s.finalAmount !== undefined ? inDays(T.offerValidityDays) : undefined,
  changes: {},
  summary: [],
}));
// When each in-memory request was submitted (ms), to simulate underwriting.
const submittedAtMs: Record<string, number> = {};
let nextNo = T.nextNumber;

// Underwriting answers after a delay: final = estimate ± fees.
const advance = (e: Endorsement): Endorsement => {
  const at = submittedAtMs[e.number];
  if (!at || e.status === 'awaiting_approval' || e.status === 'issued') return e;
  if (Date.now() - at < T.underwritingDelayMs) {
    return { ...e, status: Date.now() - at < T.underwritingDelayMs / 3 ? 'calculating' : 'underwriting' };
  }
  // Fees always go against the customer: smaller refund or bigger payment.
  const fee =
    e.type === 'end_early'
      ? T.cancellationFee
      : e.type === 'covers'
      ? T.adminFee
      : e.type === 'period'
      ? T.extensionTariffIncrease
      : 0;
  const finalAmount = e.estimate + fee;
  const note =
    e.type === 'end_early'
      ? 'The proof document was checked. A cancellation fee of {fee} MRU was deducted.'
      : e.type === 'covers'
      ? 'An administration fee of {fee} MRU was applied to the endorsement.'
      : e.type === 'period'
      ? 'The 2027 tariff was applied to the extension days.'
      : 'The data was matched with the updated vehicle registration.';
  const updated: Endorsement = {
    ...e,
    status: 'awaiting_approval',
    finalAmount,
    underwritingNote: note,
    offerValidUntil: inDays(T.offerValidityDays),
    decidedAt: stamp(),
  };
  store = store.map(x => (x.number === e.number ? updated : x));
  return updated;
};

export const listEndorsablePolicies = async () => {
  await delay(300);
  return policies;
};

export const listEndorsements = async () => {
  await delay(400);
  return store.map(advance);
};

export const getEndorsement = async (number: string) => {
  await delay(300);
  const e = store.find(x => x.number === number);
  return e ? advance(e) : undefined;
};

export const submitEndorsement = async (
  type: EndorsementType,
  policy: EndorsablePolicy,
  changes: EndorsementChanges,
  estimate: number,
  summary: Endorsement['summary'],
) => {
  await delay(1200);
  if (type === 'end_early' && policy.openClaim) {
    throw new EndorsementError('OPEN_CLAIM', 'Open claim');
  }
  const e: Endorsement = {
    number: `END-MOT-26-${String(nextNo++).padStart(5, '0')}`,
    type,
    policyNumber: policy.policyNumber,
    vehicle: policy.vehicle,
    status: 'calculating',
    requestedAt: fmtDate(new Date()),
    submittedAt: stamp(),
    estimate,
    changes,
    summary,
    effectiveDate: changes.effectiveDate ?? changes.endDate,
  };
  submittedAtMs[e.number] = Date.now();
  store = [e, ...store];
  return e;
};

const set = (number: string, patch: Partial<Endorsement>) => {
  store = store.map(x => (x.number === number ? { ...x, ...patch } : x));
  return store.find(x => x.number === number)!;
};

// Accept the final premium. Payments need the Bankily code.
export const acceptEndorsement = async (number: string, bankilyCode?: string) => {
  await delay(1200);
  const e = store.find(x => x.number === number)!;
  if ((e.finalAmount ?? 0) > 0 && bankilyCode !== T.bankilyCode) {
    throw new EndorsementError('INVALID_PAYMENT_CODE', 'Incorrect payment code');
  }
  return set(number, {
    status: 'issued',
    endorsementNumber: number.replace('END-', 'AV-'),
    decidedAt: stamp(),
    effectiveDate: e.effectiveDate ?? fmtDate(new Date()),
  });
};

export const rejectEndorsement = async (number: string) => {
  await delay(800);
  return set(number, { status: 'rejected', decidedAt: stamp() });
};

export const cancelEndorsement = async (number: string) => {
  await delay(800);
  return set(number, { status: 'cancelled', decidedAt: stamp() });
};
