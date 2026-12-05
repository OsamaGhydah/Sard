import { useCallback, useEffect, useMemo, useState } from 'react';
import { MOTOR_CLAIM_TEST_DATA as T } from '@/testData';
import { listMotorPolicies } from '../api/motorClaim.api';
import { ClaimCause, ClaimCoverKey, MotorClaimData, MotorPolicy } from '../types';

export const CLAIM_STEPS = ['Incident details', 'Parties and liability', 'Review and submit'];
export type ClaimScreen = 'incident' | 'parties' | 'review' | 'submitted';
const ORDER: ClaimScreen[] = ['incident', 'parties', 'review'];

const pad = (n: number) => String(n).padStart(2, '0');
export const fmtDate = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
export const fmtTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const parseDate = (s: string) => {
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return undefined;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return d.getDate() === Number(m[1]) ? d : undefined;
};
const withTime = (date: string, time: string) => {
  const d = parseDate(date);
  const m = time.match(/^(\d{2}):(\d{2})$/);
  if (!d || !m || Number(m[1]) > 23 || Number(m[2]) > 59) return undefined;
  d.setHours(Number(m[1]), Number(m[2]));
  return d;
};

// Causes where a third party is involved and liability must be set.
export const CAUSES_WITH_PARTIES: ClaimCause[] = ['collision', 'other'];
// Causes that need a police report number.
const NEEDS_POLICE_REPORT: ClaimCause[] = ['theft', 'fire'];

const initial = (): MotorClaimData => ({
  dateChoice: 'today',
  date: fmtDate(new Date()),
  time: fmtTime(new Date()),
  place: '',
  placeFromGps: false,
  policeReport: '',
  damagePhotos: [],
  otherName: '',
  otherPhone: '',
  otherType: 'individual',
  showOtherInsurance: false,
  otherInsurer: '',
  otherPolicy: '',
  otherPolicyExpiry: '',
  otherNationality: 'Mauritanian',
  damageTypes: [],
  sharePct: 50,
  confirmed: false,
});

const isPhone = (p: string) => /^[234]\d{7}$/.test(p.replace(/\D/g, '').replace(/^222/, ''));

export const useMotorClaim = () => {
  const [screen, setScreen] = useState<ClaimScreen>('incident');
  const [data, setData] = useState<MotorClaimData>(initial);
  const [policies, setPolicies] = useState<MotorPolicy[]>([]);

  const update = useCallback((patch: Partial<MotorClaimData>) => setData(d => ({ ...d, ...patch })), []);

  useEffect(() => {
    listMotorPolicies().then(list => {
      setPolicies(list);
      // Preselect the first policy that is still active.
      const today = new Date();
      const active = list.find(p => (parseDate(p.coverTo) ?? today) >= today);
      setData(d => (d.policyNumber ? d : { ...d, policyNumber: active?.policyNumber }));
    });
  }, []);

  const policy = policies.find(p => p.policyNumber === data.policyNumber);
  const hasParties = !!data.cause && CAUSES_WITH_PARTIES.includes(data.cause);

  /* ---------- C1 validation ---------- */
  const incident = useMemo(() => {
    const e: Record<string, { text: string; params?: Record<string, string> }> = {};
    const warn: Record<string, { text: string; params?: Record<string, string> }> = {};
    const when = withTime(data.date, data.time);
    if (!policy) e.policy = { text: 'Choose the damaged vehicle.' };
    if (!when) e.date = { text: 'Enter a valid date and time.' };
    else if (when.getTime() > Date.now()) e.date = { text: 'The incident cannot be in the future.' };
    else if (policy) {
      const from = parseDate(policy.coverFrom)!;
      const to = parseDate(policy.coverTo)!;
      to.setHours(23, 59);
      if (when < from || when > to) {
        e.date = {
          text: 'Outside the policy period ({from} – {to}). This incident is not covered.',
          params: { from: policy.coverFrom, to: policy.coverTo },
        };
      }
      const days = Math.floor((Date.now() - when.getTime()) / 86400000);
      if (days > T.lateDeclarationDays) {
        warn.date = {
          text: 'Declared {days} days after the incident. Claims should be declared within {limit} days; we may ask why.',
          params: { days: String(days), limit: String(T.lateDeclarationDays) },
        };
      }
    }
    if (!data.cause) e.cause = { text: 'Choose what happened.' };
    if (!data.result) e.result = { text: 'Choose the result of the incident.' };
    if (!data.place.trim()) e.place = { text: 'Add where it happened.' };
    const needsPv =
      (!!data.cause && NEEDS_POLICE_REPORT.includes(data.cause)) ||
      data.result === 'bodily' ||
      data.result === 'material_bodily';
    if (needsPv && !data.policeReport.trim()) {
      e.policeReport = { text: 'A police report number is required for this type of incident.' };
    }
    if (data.cause !== 'theft' && data.damagePhotos.length < T.minDamagePhotos) {
      e.photos = { text: 'Add at least {n} photos of the damage.', params: { n: String(T.minDamagePhotos) } };
    }
    return { errors: e, warnings: warn, needsPv };
  }, [data, policy]);

  /* ---------- C2 validation ---------- */
  const availableCovers: ClaimCoverKey[] = policy?.covers ?? [];
  const parties = useMemo(() => {
    const e: Record<string, { text: string; params?: Record<string, string> }> = {};
    if (!data.cover) e.cover = { text: 'Choose the cover you are claiming on.' };
    else if (!availableCovers.includes(data.cover)) {
      e.cover = { text: 'Your policy does not include this cover.' };
    }
    if (hasParties) {
      if (!data.party) e.party = { text: 'Choose who was damaged.' };
      if (data.party === 'other') {
        if (data.otherName.trim().length < 3) e.otherName = { text: 'Enter the name of the party or entity.' };
        if (!isPhone(data.otherPhone)) e.otherPhone = { text: 'Enter a valid Mauritanian number (8 digits).' };
      }
      if (!data.liability) e.liability = { text: 'Choose who was responsible.' };
      // Recourse against the other party's insurer needs its details.
      if (data.liability && data.liability !== 'us') {
        if (!data.otherInsurer) e.otherInsurer = { text: "Enter the other party's insurer." };
        if (!data.otherPolicy.trim()) e.otherPolicy = { text: "Enter the other party's policy number." };
      }
      // Third-party liability pays others only when we are (partly) liable.
      if (data.cover === 'motor_tpl' && data.liability === 'others') {
        e.cover = { text: "If the other party is fully liable, their insurer pays: choose “Vehicle damage” or claim from their insurer." };
      }
    }
    if (!data.damageTypes.length) e.damageTypes = { text: 'Choose at least one type of damage.' };
    return e;
  }, [data, hasParties, availableCovers]);

  // Company share of liability, for the review (on us = 100, on others = 0).
  const liabilityPct = !hasParties ? 100 : data.liability === 'us' ? 100 : data.liability === 'others' ? 0 : data.sharePct;

  const stepIndex = screen === 'submitted' ? CLAIM_STEPS.length + 1 : ORDER.indexOf(screen) + 1;
  const back = (): boolean => {
    const i = ORDER.indexOf(screen);
    if (i <= 0 || screen === 'submitted') return false;
    setScreen(ORDER[i - 1]);
    return true;
  };

  return {
    screen,
    setScreen,
    stepIndex,
    back,
    data,
    update,
    policies,
    policy,
    hasParties,
    incident,
    parties,
    availableCovers,
    liabilityPct,
  };
};

export type MotorClaim = ReturnType<typeof useMotorClaim>;
