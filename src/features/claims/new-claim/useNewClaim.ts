import { useCallback, useState } from 'react';
import { CLAIMS_TEST_DATA } from '@/testData';
import type { Claim, NewClaimData } from '@/features/claims/types';
import { parseDate } from '@/features/claims/utils/claimHelpers';

// One list drives the header (counter + bars) and the step switch.
export const CLAIM_STEPS = [
  'Coverage and traveller',
  'Date and country',
  'Amount and details',
  'Documents',
] as const;

export const CLAIM_STEP = { cover: 1, date: 2, amount: 3, docs: 4, review: 5, success: 6 } as const;

const EMPTY: NewClaimData = {
  coverId: undefined,
  travellerId: CLAIMS_TEST_DATA.policy.travellers[0]?.id,
  incidentDate: undefined,
  countryCode: undefined,
  amount: '',
  reference: '',
  notes: '',
  attachments: [],
  confirmed: false,
};

export type NewClaimStepProps = {
  data: NewClaimData;
  update: (patch: Partial<NewClaimData> | ((d: NewClaimData) => Partial<NewClaimData>)) => void;
};

// ---- Rules (shared by the steps, the footer and the review)

export const coverOfData = (d: NewClaimData) =>
  CLAIMS_TEST_DATA.policy.covers.find(c => c.id === d.coverId);

export const isInCover = (date?: string) => {
  const { coverFrom, coverTo } = CLAIMS_TEST_DATA.policy;
  const d = parseDate(date);
  const a = parseDate(coverFrom);
  const b = parseDate(coverTo);
  return !!d && !!a && !!b && d >= a && d <= b;
};

// Share of the cover limit used by the amount (MRU -> EUR).
export const limitUse = (d: NewClaimData) => {
  const cover = coverOfData(d);
  const mru = Number(d.amount) || 0;
  if (!cover) return null;
  const eur = mru / CLAIMS_TEST_DATA.eurRate;
  return {
    eur,
    limitEur: cover.limitEur,
    percent: Math.min(100, Math.round((eur / cover.limitEur) * 100)),
    over: eur > cover.limitEur,
    leftEur: Math.max(0, Math.round(cover.limitEur - eur)),
  };
};

export const stepValid = (step: number, d: NewClaimData) => {
  switch (step) {
    case CLAIM_STEP.cover:
      return !!d.coverId && !!d.travellerId;
    case CLAIM_STEP.date:
      return isInCover(d.incidentDate) && !!d.countryCode;
    case CLAIM_STEP.amount:
      return Number(d.amount) > 0 && !limitUse(d)?.over;
    case CLAIM_STEP.docs:
      return d.attachments.some(a => a.progress === 100) && d.attachments.every(a => a.progress === 100);
    case CLAIM_STEP.review:
      return d.confirmed;
    default:
      return true;
  }
};

// Footer percentage: 25 per completed step, documents count 21, the final
// confirmation the last 4 (design: 25 / 50 / 75 / 96).
export const completion = (d: NewClaimData) =>
  (stepValid(1, d) ? 25 : 0) +
  (stepValid(2, d) ? 25 : 0) +
  (stepValid(3, d) ? 25 : 0) +
  (stepValid(4, d) ? 21 : 0) +
  (d.confirmed ? 4 : 0);

export const useNewClaim = () => {
  const [step, setStep] = useState<number>(CLAIM_STEP.cover);
  const [data, setData] = useState<NewClaimData>(EMPTY);
  const [submitted, setSubmitted] = useState<Claim | null>(null);

  const update = useCallback<NewClaimStepProps['update']>(
    patch => setData(d => ({ ...d, ...(typeof patch === 'function' ? patch(d) : patch) })),
    [],
  );

  return { step, setStep, data, update, submitted, setSubmitted };
};
