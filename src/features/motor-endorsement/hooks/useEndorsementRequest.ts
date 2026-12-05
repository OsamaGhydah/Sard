import { useCallback, useEffect, useMemo, useState } from 'react';
import { listEndorsablePolicies } from '../api/endorsement.api';
import {
  coversEstimate,
  endEarlyEstimate,
  fmtDate,
  parseDate,
  periodEstimate,
  today,
  vehicleEstimate,
} from '../logic/pricing';
import { PLAN_META, PLAN_ORDER, REASONS, USAGE_LABEL, plainMoney } from '../data/labels';
import {
  Endorsement,
  EndorsablePolicy,
  EndorsementChanges,
  EndorsementType,
  EndReason,
  PlanKey,
  UploadedDoc,
  UsageKey,
  VehicleInfo,
} from '../types';

export const REQUEST_STEPS = ['Endorsement type', 'Changes', 'Review and submit'];
export type RequestScreen = 'type' | 'changes' | 'review' | 'submitted';

type Err = { text: string; params?: Record<string, string> };

// Editable vehicle fields (plate / VIN / registration / engine number are locked).
export const EDITABLE_VEHICLE: (keyof VehicleInfo)[] = [
  'vehicleType',
  'makeModel',
  'bodyType',
  'color',
  'fuel',
  'seats',
  'engineCc',
];

export const useEndorsementRequest = (initialType?: EndorsementType, initialPolicy?: string) => {
  const [screen, setScreen] = useState<RequestScreen>('type');
  const [policies, setPolicies] = useState<EndorsablePolicy[]>([]);
  const [policyNumber, setPolicyNumber] = useState<string | undefined>(initialPolicy);
  const [type, setType] = useState<EndorsementType | undefined>(initialType);
  const [confirmed, setConfirmed] = useState(false);

  // Per-type inputs.
  const [plan, setPlan] = useState<PlanKey>();
  const [usage, setUsage] = useState<UsageKey>();
  const [insuredValue, setInsuredValue] = useState('');
  const [effectiveDate, setEffectiveDate] = useState(fmtDate(today()));
  const [reason, setReason] = useState<EndReason>();
  const [endDate, setEndDate] = useState(fmtDate(today()));
  const [newEndDate, setNewEndDate] = useState('');
  const [vehicle, setVehicle] = useState<Partial<VehicleInfo>>({});
  const [docs, setDocs] = useState<UploadedDoc[]>([]);
  const [vehiclePhoto, setVehiclePhoto] = useState<UploadedDoc>();

  useEffect(() => {
    listEndorsablePolicies().then(list => {
      setPolicies(list);
      setPolicyNumber(p => p ?? list[0]?.policyNumber);
    });
  }, []);

  const policy = policies.find(p => p.policyNumber === policyNumber);

  // Reset the inputs to the policy's current values when the policy changes.
  useEffect(() => {
    if (!policy) return;
    setPlan(policy.plan);
    setUsage(policy.usage);
    setInsuredValue(String(policy.insuredValue));
    setVehicle({});
    setDocs([]);
    setVehiclePhoto(undefined);
    setNewEndDate('');
  }, [policy]);

  const value = Number(insuredValue.replace(/\D/g, '')) || 0;
  const valueRange = policy
    ? { min: Math.round((policy.insuredValue * 0.62) / 50000) * 50000, max: Math.round((policy.insuredValue * 1.39) / 50000) * 50000 }
    : undefined;

  /* ---------- estimate + summary + errors for the chosen type ---------- */
  const calc = useMemo(() => {
    const errors: Record<string, Err> = {};
    let diff = 0;
    let detail: Record<string, number | boolean> = {};
    const summary: Endorsement['summary'] = [];
    const changes: EndorsementChanges = {};
    if (!policy || !type) return { errors, diff, detail, summary, changes, needsPhotos: false };

    const t0 = today();
    const effective = parseDate(effectiveDate);
    let needsPhotos = false;

    if (type === 'covers') {
      if (!effective) errors.effectiveDate = { text: 'Enter a valid date (dd/mm/yyyy).' };
      else if (effective < t0) errors.effectiveDate = { text: 'Cannot be before today.' };
      else if (effective > parseDate(policy.endDate)!) errors.effectiveDate = { text: 'Must be before the policy ends.' };
      if (plan !== 'liability' && valueRange && (value < valueRange.min || value > valueRange.max)) {
        errors.insuredValue = {
          text: 'Suggested range for {vehicle}: {min} – {max} MRU.',
          params: { vehicle: policy.vehicle, min: plainMoney(valueRange.min), max: plainMoney(valueRange.max) },
        };
      }
      const nothingChanged = plan === policy.plan && usage === policy.usage && value === policy.insuredValue;
      if (nothingChanged) errors.nothing = { text: 'Change at least one item to request an endorsement.' };
      // Moving up to a plan with damage covers needs the 4 vehicle photos.
      needsPhotos = PLAN_ORDER.indexOf(plan!) > PLAN_ORDER.indexOf(policy.plan);
      if (needsPhotos && docs.length < 4) errors.photos = { text: 'Add the 4 photos of the vehicle (front, rear, both sides).' };
      if (effective && plan && usage) {
        const e = coversEstimate(policy, plan, usage, value || policy.insuredValue, effective);
        diff = e.diff;
        detail = { current: e.current, next: e.next, days: e.days };
      }
      if (plan !== policy.plan) summary.push({ label: 'Plan', from: PLAN_META[policy.plan].label, to: PLAN_META[plan!].label });
      if (value !== policy.insuredValue) summary.push({ label: 'Insured value', from: plainMoney(policy.insuredValue), to: plainMoney(value) });
      summary.push({
        label: 'Usage',
        from: USAGE_LABEL[policy.usage],
        to: usage === policy.usage ? `${USAGE_LABEL[usage!]} (no change)` : USAGE_LABEL[usage!],
      });
      Object.assign(changes, { plan, usage, insuredValue: value, effectiveDate, documents: docs });
    }

    if (type === 'end_early') {
      const end = parseDate(endDate);
      if (policy.openClaim) errors.blocked = { text: 'blocked' };
      if (!reason) errors.reason = { text: 'Choose the reason.' };
      if (!end) errors.endDate = { text: 'Enter a valid date (dd/mm/yyyy).' };
      else if (end < t0) errors.endDate = { text: 'The earliest possible date is today ({today}).', params: { today: fmtDate(t0) } };
      else if (end >= parseDate(policy.endDate)!) errors.endDate = { text: 'Must be before the policy ends.' };
      if (!docs.length) errors.docs = { text: 'Upload the proof document.' };
      if (end) {
        const e = endEarlyEstimate(policy, end);
        diff = e.diff;
        detail = { total: e.total, used: e.used, unused: e.unused, paid: e.paid };
      }
      summary.push({ label: 'Reason', from: '—', to: REASONS.find(r => r.key === reason)?.label ?? '—' });
      summary.push({ label: 'End of cover', from: policy.endDate, to: endDate });
      Object.assign(changes, { reason, endDate, documents: docs });
    }

    if (type === 'period') {
      const end = parseDate(newEndDate);
      const e = end ? periodEstimate(policy, end) : undefined;
      if (!end) errors.newEndDate = { text: 'Choose the new end date.' };
      else if (end <= parseDate(policy.endDate)!) errors.newEndDate = { text: 'Must be after the current end date.' };
      else if (e && end > e.maxEnd) {
        errors.newEndDate = { text: 'The policy cannot exceed {n} months (until {max}).', params: { n: '18', max: fmtDate(e.maxEnd) } };
      }
      if (e) {
        diff = e.diff;
        detail = { extraDays: e.extraDays, daily: e.daily, totalDays: e.totalDays, totalMonths: e.totalMonths };
      }
      summary.push({ label: 'Start date', from: policy.startDate, to: `${policy.startDate} (no change)` });
      summary.push({ label: 'End date', from: policy.endDate, to: newEndDate || '—' });
      Object.assign(changes, { newEndDate });
    }

    if (type === 'vehicle') {
      const edited = EDITABLE_VEHICLE.filter(k => vehicle[k] !== undefined && vehicle[k] !== policy.vehicleInfo[k]);
      if (!edited.length) errors.nothing = { text: 'Change at least one field to request an endorsement.' };
      const seats = Number(vehicle.seats ?? policy.vehicleInfo.seats);
      if (!seats || seats < 1 || seats > 60) errors.seats = { text: 'Between 1 and 60.' };
      const cc = Number(vehicle.engineCc ?? policy.vehicleInfo.engineCc);
      if (!cc || cc < 50 || cc > 10000) errors.engineCc = { text: 'Between 50 and 10,000.' };
      if (!docs.length) errors.docs = { text: 'The updated vehicle registration is required for any change.' };
      const e = vehicleEstimate(policy, cc, t0);
      diff = e.diff;
      detail = { engineChanged: e.engineChanged, days: e.days };
      edited.forEach(k => summary.push({ label: VEHICLE_LABEL[k], from: String(policy.vehicleInfo[k]), to: String(vehicle[k]) }));
      Object.assign(changes, { vehicle: Object.fromEntries(edited.map(k => [k, vehicle[k]])), documents: [...docs, ...(vehiclePhoto ? [vehiclePhoto] : [])] });
    }

    return { errors, diff, detail, summary, changes, needsPhotos };
  }, [policy, type, plan, usage, value, valueRange, effectiveDate, reason, endDate, newEndDate, vehicle, docs, vehiclePhoto]);

  const stepIndex = screen === 'submitted' ? REQUEST_STEPS.length + 1 : ['type', 'changes', 'review'].indexOf(screen) + 1;
  const back = useCallback((): boolean => {
    if (screen === 'changes') setScreen('type');
    else if (screen === 'review') setScreen('changes');
    else return false;
    return true;
  }, [screen]);

  return {
    screen,
    setScreen,
    stepIndex,
    back,
    policies,
    policy,
    setPolicyNumber,
    type,
    setType,
    confirmed,
    setConfirmed,
    plan,
    setPlan,
    usage,
    setUsage,
    insuredValue,
    setInsuredValue,
    valueRange,
    effectiveDate,
    setEffectiveDate,
    reason,
    setReason,
    endDate,
    setEndDate,
    newEndDate,
    setNewEndDate,
    vehicle,
    setVehicle,
    docs,
    setDocs,
    vehiclePhoto,
    setVehiclePhoto,
    ...calc,
  };
};

export const VEHICLE_LABEL: Record<keyof VehicleInfo, string> = {
  plateNumber: 'Plate number',
  vin: 'Chassis number (VIN)',
  registrationNumber: 'Vehicle registration number',
  engineNumber: 'Engine number',
  vehicleType: 'Vehicle type',
  makeModel: 'Make and model',
  bodyType: 'Body type',
  color: 'Vehicle colour',
  fuel: 'Fuel type',
  seats: 'Seats',
  engineCc: 'Engine capacity (cc)',
};

export type EndorsementRequest = ReturnType<typeof useEndorsementRequest>;
