// Fake claims services backed by '@/testData'. Same shape the real calls
// will have, so wiring the API only touches this file.
// The list lives in memory: a submitted claim shows up in the list until
// the app restarts.
import { CLAIMS_SAMPLE_MODE, CLAIMS_TEST_DATA } from '@/testData';
import type { Claim, NewClaimData } from '@/features/claims/types';

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

let store: Claim[] = CLAIMS_SAMPLE_MODE === 'empty' ? [] : [...CLAIMS_TEST_DATA.claims];
let nextNo = CLAIMS_TEST_DATA.nextClaimNo;

export const listClaims = async (): Promise<Claim[]> => {
  await wait(400);
  return store;
};

export const getClaim = (claimNo: string) => store.find(c => c.claimNo === claimNo) ?? null;

const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
const nowStamp = () => {
  const d = new Date();
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const inDays = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const submitClaim = async (data: NewClaimData): Promise<Claim> => {
  await wait(CLAIMS_TEST_DATA.submitDelayMs);
  const { policy, countries } = CLAIMS_TEST_DATA;
  const claim: Claim = {
    claimNo: `CLM-26-${String(nextNo++).padStart(5, '0')}`,
    coverId: data.coverId ?? '',
    status: 'review',
    travellerName: policy.travellers.find(t => t.id === data.travellerId)?.fullName ?? '',
    policyNo: policy.policyNo,
    incidentDate: data.incidentDate ?? '',
    country: countries.find(c => c.code === data.countryCode)?.name ?? '',
    amount: Number(data.amount) || 0,
    reference: data.reference || undefined,
    notes: data.notes || undefined,
    attachments: data.attachments.map(a => ({ name: a.name })),
    submittedAt: nowStamp(),
    decisionExpected: inDays(5),
    payoutTo: CLAIMS_TEST_DATA.payoutTo,
  };
  store = [claim, ...store];
  return claim;
};

// Adds a claim made by another flow (e.g. motor claims) to the same list.
export const nextClaimNo = () => 'CLM-26-' + String(nextNo++).padStart(5, '0');
export const addClaim = (claim: Claim) => {
  store = [claim, ...store];
  return claim;
};

// Simulated upload: reports progress, then resolves.
export const uploadClaimFile = (onProgress: (p: number) => void) =>
  new Promise<void>(resolve => {
    let p = 0;
    const step = CLAIMS_TEST_DATA.uploadMs / 10;
    const t = setInterval(() => {
      p += 10;
      onProgress(Math.min(p, 100));
      if (p >= 100) {
        clearInterval(t);
        resolve();
      }
    }, step);
  });
