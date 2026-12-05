import { useCallback, useState } from 'react';
import { TRAVEL_TEST_DATA } from '@/testData';
import type { TravelJourneyData } from '@/features/travel/types';
import { tripDays } from '@/features/travel/utils/travelDates';

// One list drives the header (counter + bars) and the step switch, so adding
// or reordering a step here updates both.
export const TRAVEL_STEPS = [
  'Trip details',
  'Coverage',
  'Passports',
  'Quote and review',
  'Payment',
] as const;

export const STEP = {
  trip: 1,
  coverage: 2,
  passports: 3,
  review: 4,
  payment: 5,
  success: TRAVEL_STEPS.length + 1,
} as const;
export const TRAVEL_SUCCESS_STEP = STEP.success;

export type TravelStepProps = {
  data: TravelJourneyData;
  update: (
    patch:
      | Partial<TravelJourneyData>
      | ((d: TravelJourneyData) => Partial<TravelJourneyData>),
  ) => void;
  onNext: () => void;
  goTo: (step: number) => void;
};

export const useTravelJourney = (start?: { data?: TravelJourneyData; step: number }) => {
  const [step, setStep] = useState(start?.step ?? STEP.trip);
  const [data, setData] = useState<TravelJourneyData>(start?.data ?? TRAVEL_TEST_DATA.initial);

  const update = useCallback<TravelStepProps['update']>(
    patch =>
      setData(d => ({ ...d, ...(typeof patch === 'function' ? patch(d) : patch) })),
    [],
  );
  const next = useCallback(() => setStep(s => Math.min(s + 1, STEP.success)), []);
  const goTo = useCallback((s: number) => setStep(s), []);
  // Returns false on the first step so the screen can leave the journey.
  const back = useCallback(() => {
    if (step <= STEP.trip || step === STEP.success) return false;
    setStep(s => s - 1);
    return true;
  }, [step]);

  return { step, data, update, next, back, goTo, setData, setStep };
};

// ---- Pricing (MRU), used by every step's footer

export const pricing = (data: TravelJourneyData) => {
  const zone = TRAVEL_TEST_DATA.zones.find(z => z.id === data.zoneId);
  const plan = TRAVEL_TEST_DATA.planTypes.find(p => p.id === data.planType);
  const days = tripDays(data.departDate, data.returnDate);
  if (!zone || !plan || !days) return null;
  const travellers = Math.max(data.travellers.length, 1);
  const base = Math.round(zone.dailyRate * days * travellers * plan.priceFactor);
  const addons = TRAVEL_TEST_DATA.addons
    .filter(a => data.addons.includes(a.id))
    .reduce((sum, a) => sum + a.price * travellers, 0);
  const fees = TRAVEL_TEST_DATA.fees;
  return { days, travellers, base, addons, fees, total: base + addons + fees };
};

// Step 1 shows the estimate before add-ons and fees.
export const estimatePrice = (data: TravelJourneyData) => pricing(data)?.base ?? null;

export const labelOf = (list: { id: string; label: string }[], id?: string) =>
  list.find(o => o.id === id)?.label ?? '-';

export const formatAmount = (n: number) =>
  Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
