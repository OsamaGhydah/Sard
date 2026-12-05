// Estimated premium difference for each endorsement type (before underwriting).
// Positive = the customer pays, negative = refund.
import { MOTOR_ENDORSEMENT_TEST_DATA as T } from '@/testData';
import { EndorsablePolicy, PlanKey, UsageKey } from '../types';

const DAY = 86400000;
const pad = (n: number) => String(n).padStart(2, '0');
export const fmtDate = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
export const parseDate = (s?: string) => {
  const m = s?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return undefined;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return d.getDate() === Number(m[1]) ? d : undefined;
};
export const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
export const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY);
export const addMonths = (d: Date, n: number) => {
  const r = new Date(d);
  r.setMonth(r.getMonth() + n);
  return r;
};

const round10 = (n: number) => Math.round(n / 10) * 10;

// Annual premium of a plan for a usage and insured value. Damage plans scale
// with the vehicle value; liability does not.
export const annualPremium = (plan: PlanKey, usage: UsageKey, insuredValue: number, baseValue: number) => {
  const base = T.planPrices[plan] * T.usageMultiplier[usage];
  const valueFactor = plan === 'liability' ? 1 : insuredValue / baseValue;
  return round10(base * valueFactor);
};

export const remainingDays = (policy: EndorsablePolicy, from: Date) =>
  Math.max(0, daysBetween(from, parseDate(policy.endDate)!) + 1);

// 1 · Change covers: difference of annual premiums, for the days left.
export const coversEstimate = (
  policy: EndorsablePolicy,
  plan: PlanKey,
  usage: UsageKey,
  insuredValue: number,
  effective: Date,
) => {
  const current = policy.annualPremium;
  const next = annualPremium(plan, usage, insuredValue, policy.insuredValue);
  const days = remainingDays(policy, effective);
  return { current, next, days, diff: round10(((next - current) * days) / 365) };
};

// 2 · End early: refund of the unused days (pro rata).
export const endEarlyEstimate = (policy: EndorsablePolicy, endDate: Date) => {
  const start = parseDate(policy.startDate)!;
  const total = daysBetween(start, parseDate(policy.endDate)!) + 1;
  const used = Math.min(total, Math.max(0, daysBetween(start, endDate) + 1));
  const unused = total - used;
  return { total, used, unused, paid: policy.annualPremium, diff: -round10((policy.annualPremium * unused) / total) };
};

// 3 · Change period: daily premium × extra days. Max total length: 18 months.
export const periodEstimate = (policy: EndorsablePolicy, newEnd: Date) => {
  const start = parseDate(policy.startDate)!;
  const oldEnd = parseDate(policy.endDate)!;
  const extraDays = daysBetween(oldEnd, newEnd);
  const daily = Math.round(policy.annualPremium / 365);
  const totalDays = daysBetween(start, newEnd) + 1;
  const maxEnd = addMonths(start, T.maxPolicyMonths);
  maxEnd.setDate(maxEnd.getDate() - 1);
  return {
    extraDays,
    daily,
    totalDays,
    totalMonths: Math.round(totalDays / 30.4),
    maxEnd,
    diff: round10(daily * extraDays),
  };
};

// 4 · Vehicle info: only an engine capacity change (>10%) changes the premium.
export const vehicleEstimate = (policy: EndorsablePolicy, newCc: number, effective: Date) => {
  const oldCc = Number(policy.vehicleInfo.engineCc) || 0;
  const changed = oldCc > 0 && Math.abs(newCc - oldCc) / oldCc > 0.1;
  const days = remainingDays(policy, effective);
  const damagePart = policy.plan === 'liability' ? 0 : policy.annualPremium - T.planPrices.liability;
  const surcharge = changed ? (damagePart * T.engineChangeSurchargePct) / 100 : 0;
  return { engineChanged: changed, days, diff: round10((surcharge * days) / 365) };
};
