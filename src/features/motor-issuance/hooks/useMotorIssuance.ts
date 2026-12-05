import { useCallback, useMemo, useState } from 'react';
import { MOTOR_TEST_DATA } from '@/testData';
import {
  getGuaranteesForPackage,
  getPackage,
  formatAmount,
  getPackagesForUsage,
  GUARANTEES,
  insuredValueRange,
} from '../data/catalog';

export type PlanError = { text: string; params?: Record<string, string> };
import { IssuanceScreen, IssuanceStage, IssuanceState } from '../types';

const pad = (n: number) => String(n).padStart(2, '0');
export const formatDate = (d: Date) =>
  `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
export const parseDate = (s: string) => {
  const [d, m, y] = s.split('/').map(Number);
  if (!d || !m || !y) return undefined;
  const date = new Date(y, m - 1, d);
  return date.getDate() === d ? date : undefined;
};

const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d;
};

const initialState = (): IssuanceState => ({
  screen: 'search',
  searchMethod: 'plate',
  // Pre-filled from test data until the real APIs are wired.
  ...MOTOR_TEST_DATA.initial,
  isMainDriver: true,
  bankilyPhone: '',
  bankilyVerified: false,
  documents: {},
  usage: 'private',
  startDate: formatDate(tomorrow()),
  ...MOTOR_TEST_DATA.plan,
  guaranteeAmounts: Object.fromEntries(GUARANTEES.map(g => [g.key, g.defaultAmount])),
  photos: {},
  extraDocuments: {},
  acceptedTerms: false,
  acceptedDebit: false,
  paymentMethod: 'bankily',
});

export const SCREEN_STAGE: Record<IssuanceScreen, IssuanceStage> = {
  search: IssuanceStage.VehicleOwner,
  review: IssuanceStage.VehicleOwner,
  plan: IssuanceStage.PlanPricing,
  guarantees: IssuanceStage.PlanPricing,
  photos: IssuanceStage.VehicleDocuments,
  underwriting: IssuanceStage.Underwriting,
  payment: IssuanceStage.Payment,
  issued: IssuanceStage.Payment,
};

export const STAGES = [
  'Vehicle & owner',
  'Plan & pricing',
  'Vehicle documents',
  'Contract & underwriting',
  'Payment',
];

// Adds working hours, skipping the weekend (Saturday and Sunday in Mauritania).
export const addWorkingHours = (from: Date, hours: number) => {
  const d = new Date(from);
  let left = hours;
  while (left > 0) {
    d.setHours(d.getHours() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) left--;
  }
  return d;
};

const parseAmount = (s: string) => Number(s.replace(/[^\d]/g, '')) || 0;

export const useMotorIssuance = () => {
  const [state, setState] = useState<IssuanceState>(initialState);

  const update = useCallback(
    (patch: Partial<IssuanceState>) => setState(s => ({ ...s, ...patch })),
    [],
  );

  const vehicleAge = state.vehicle
    ? new Date().getFullYear() - state.vehicle.year
    : 0;

  const packages = useMemo(() => {
    const all = getPackagesForUsage(state.usage);
    return all.map(p => ({
      ...p,
      // Figma: each package has a max vehicle age; the pill shows it.
      ageLimited: p.maxVehicleAge !== undefined && vehicleAge > p.maxVehicleAge,
    }));
  }, [state.usage, vehicleAge]);
  const eligiblePackages = packages.filter(p => !p.ageLimited);

  const selectedPackage = getPackage(state.usage, state.packageId);
  const guarantees = getGuaranteesForPackage(state.packageId);

  // Package premium + the cover chosen on each guarantee (A6).
  const premium = useMemo(() => {
    if (!selectedPackage) return 0;
    const extras = guarantees.reduce(
      (sum, g) => sum + (state.guaranteeAmounts[g.key] ?? g.defaultAmount) * g.ratePerUnit,
      0,
    );
    return Math.round(selectedPackage.annualPremium + (state.screen === 'plan' ? 0 : extras));
  }, [selectedPackage, guarantees, state.guaranteeAmounts, state.screen]);

  const endDate = useMemo(() => {
    const start = parseDate(state.startDate);
    if (!start) return '';
    const end = new Date(start);
    end.setFullYear(end.getFullYear() + 1);
    end.setDate(end.getDate() - 1);
    return formatDate(end);
  }, [state.startDate]);

  // A5 validation (Figma states: value out of range, start date in the past).
  const insured = parseAmount(state.insuredValue);
  const newValue = parseAmount(state.newValue);
  const valueRange = useMemo(
    () => (newValue ? insuredValueRange(newValue, vehicleAge) : undefined),
    [newValue, vehicleAge],
  );
  const planErrors = useMemo(() => {
    const errors: { startDate?: PlanError; insuredValue?: PlanError; newValue?: PlanError } = {};
    const start = parseDate(state.startDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (!start) errors.startDate = { text: 'Enter a valid date (dd/mm/yyyy).' };
    else if (start < today) {
      errors.startDate = { text: 'Choose a date from today ({today}) onwards.', params: { today: formatDate(today) } };
    }
    if (!newValue) errors.newValue = { text: 'Enter the price when new.' };
    if (!insured) errors.insuredValue = { text: 'Enter the insured value.' };
    else if (valueRange && (insured < valueRange.min || insured > valueRange.max)) {
      errors.insuredValue = {
        text:
          insured > valueRange.max
            ? 'Higher than reasonable for this vehicle ({min} – {max}). Adjust the value or contact an agency.'
            : 'Lower than reasonable for this vehicle ({min} – {max}). Adjust the value or contact an agency.',
        params: { min: formatAmount(valueRange.min), max: formatAmount(valueRange.max) },
      };
    }
    return errors;
  }, [state.startDate, insured, newValue, valueRange]);

  const goTo = useCallback((screen: IssuanceScreen) => update({ screen }), [update]);

  // Package 1 has no photo step (Figma: photos only for packages 2, 3, 4).
  const nextAfterGuarantees: IssuanceScreen = selectedPackage?.requiresPhotos
    ? 'photos'
    : 'underwriting';

  const back = useCallback((): boolean => {
    const order: IssuanceScreen[] = [
      'search',
      'review',
      'plan',
      'guarantees',
      ...(selectedPackage?.requiresPhotos ? (['photos'] as IssuanceScreen[]) : []),
      'underwriting',
      'payment',
    ];
    const i = order.indexOf(state.screen);
    // Once submitted to underwriting, the quote is locked: no going back.
    if (i <= 0 || state.screen === 'underwriting' || state.screen === 'payment' || state.screen === 'issued') {
      return false;
    }
    goTo(order[i - 1]);
    return true;
  }, [state.screen, selectedPackage, goTo]);

  return {
    state,
    update,
    goTo,
    back,
    stage: SCREEN_STAGE[state.screen],
    vehicleAge,
    packages,
    eligiblePackages,
    valueRange,
    selectedPackage,
    guarantees,
    premium,
    // What the customer pays: the underwriting price if it was adjusted.
    finalPremium: state.underwriting?.adjustedPremium ?? premium,
    endDate,
    planErrors,
    nextAfterGuarantees,
    reset: () => setState(initialState()),
  };
};

export type MotorIssuance = ReturnType<typeof useMotorIssuance>;
