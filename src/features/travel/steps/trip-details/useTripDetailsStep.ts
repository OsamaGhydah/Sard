import { useEffect, useState } from 'react';
import { TRAVEL_TEST_DATA } from '@/testData';
import type {
  RegistryPerson,
  Traveller,
  TravelPlanType,
} from '@/features/travel/types';
import {
  isValidNid,
  lookupNid,
  sendHolderOtp,
  verifyHolderOtp,
} from '@/features/travel/api/travelMock.api';
import { ageOn, parseDate, tripDays } from '@/features/travel/utils/travelDates';
import {
  estimatePrice,
  TravelStepProps,
} from '@/features/travel/hooks/useTravelJourney';

let keySeed = 0;
const newTraveller = (): Traveller => ({ key: `t${++keySeed}`, nid: '', status: 'empty' });

const fromPerson = (p: RegistryPerson, extra?: Partial<Traveller>): Traveller => ({
  key: `t${++keySeed}`,
  nid: p.nid,
  status: 'verified',
  fullName: p.fullName,
  birthDate: p.birthDate,
  gender: p.gender,
  nationality: p.nationality,
  ...extra,
});

// Resize the list to `count`, keeping what is already filled in.
const resize = (list: Traveller[], count: number) =>
  list.length >= count
    ? list.slice(0, count)
    : [...list, ...Array.from({ length: count - list.length }, newTraveller)];

export const useTripDetailsStep = ({ data, update }: TravelStepProps) => {
  const planType = TRAVEL_TEST_DATA.planTypes.find(p => p.id === data.planType)!;
  // OTP sheet state (not part of the journey data).
  const [otp, setOtp] = useState({ open: false, code: '', error: '', attemptsLeft: TRAVEL_TEST_DATA.otpAttempts, verifying: false, resendIn: 0 });
  const [holderError, setHolderError] = useState('');

  const setTravellers = (fn: (list: Traveller[]) => Traveller[]) =>
    update(d => ({ travellers: fn(d.travellers) }));
  const patchTraveller = (key: string, patch: Partial<Traveller>) =>
    setTravellers(list => list.map(t => (t.key === key ? { ...t, ...patch } : t)));

  // Keep the list length inside the plan's limits.
  useEffect(() => {
    const count = Math.min(
      Math.max(data.travellers.length, planType.minTravellers),
      planType.maxTravellers,
    );
    if (count !== data.travellers.length) setTravellers(list => resize(list, count));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planType.id]);

  // ---- Plan type
  // A plan limited to some zones (visa = Schengen) moves the zone there.
  const selectPlanType = (id: TravelPlanType) =>
    update(d => {
      const allowed = TRAVEL_TEST_DATA.planTypes.find(p => p.id === id)?.zones;
      const zoneId = allowed && !allowed.includes(d.zoneId ?? '') ? allowed[0] : d.zoneId;
      return { planType: id, zoneId };
    });
  const isZoneAllowed = (zoneId: string) => !planType.zones || planType.zones.includes(zoneId);

  // ---- Dates
  const days = tripDays(data.departDate, data.returnDate);
  const datesInvalid =
    !!parseDate(data.departDate) && !!parseDate(data.returnDate) && days === null;

  // ---- Policy holder
  const holder = data.holder;
  const holderVerified = holder.otpStatus === 'verified';
  const setHolder = (patch: Partial<typeof holder>) =>
    update(d => ({ holder: { ...d.holder, ...patch } }));

  // Resend countdown while the sheet is open.
  useEffect(() => {
    if (!otp.open || otp.resendIn <= 0) return;
    const t = setTimeout(() => setOtp(o => ({ ...o, resendIn: o.resendIn - 1 })), 1000);
    return () => clearTimeout(t);
  }, [otp.open, otp.resendIn]);

  const sendOtp = async () => {
    setHolderError('');
    setHolder({ otpStatus: 'sending' });
    const res = await sendHolderOtp(holder.nid, holder.birthDate);
    if (!res.ok) {
      setHolder({ otpStatus: 'idle' });
      setHolderError(res.error);
      return;
    }
    setHolder({ otpStatus: 'sent', person: res.person });
    setOtp({ open: true, code: '', error: '', attemptsLeft: TRAVEL_TEST_DATA.otpAttempts, verifying: false, resendIn: TRAVEL_TEST_DATA.otpResendSeconds });
  };

  const resendOtp = () =>
    setOtp(o => ({ ...o, code: '', error: '', resendIn: TRAVEL_TEST_DATA.otpResendSeconds }));

  const setOtpCode = (code: string) => setOtp(o => ({ ...o, code, error: '' }));

  const closeOtp = () => {
    setOtp(o => ({ ...o, open: false }));
    setHolder({ otpStatus: 'idle' });
  };

  const verifyOtp = async () => {
    setOtp(o => ({ ...o, verifying: true }));
    const ok = await verifyHolderOtp(otp.code);
    if (ok) {
      setOtp(o => ({ ...o, open: false, verifying: false }));
      setHolder({ otpStatus: 'verified' });
      return;
    }
    const attemptsLeft = otp.attemptsLeft - 1;
    if (attemptsLeft <= 0) {
      setOtp(o => ({ ...o, open: false, verifying: false }));
      setHolder({ otpStatus: 'idle' });
      setHolderError('Too many wrong codes. Request a new code.');
      return;
    }
    setOtp(o => ({ ...o, code: '', verifying: false, attemptsLeft, error: `Wrong code. ${attemptsLeft} attempts left.` }));
  };

  // Holder travels: they become traveller 1.
  const setHolderTravels = (on: boolean) =>
    update(d => {
      const others = d.travellers.filter(t => !t.isHolder);
      const list =
        on && d.holder.person
          ? [fromPerson(d.holder.person, { isHolder: true }), ...others]
          : others;
      const count = Math.min(
        Math.max(d.travellers.length, planType.minTravellers),
        planType.maxTravellers,
      );
      return { holderTravels: on, travellers: resize(list, count) };
    });

  // ---- Travellers
  const canAdd = data.travellers.length < planType.maxTravellers;
  const canRemove = data.travellers.length > planType.minTravellers;
  const addTraveller = () => canAdd && setTravellers(l => [...l, newTraveller()]);
  const removeTraveller = () =>
    canRemove &&
    setTravellers(l => {
      // Drop the last non-holder traveller.
      const idx = l.map(t => !t.isHolder).lastIndexOf(true);
      return idx < 0 ? l : l.filter((_, i) => i !== idx);
    });

  const verifyTraveller = async (t: Traveller) => {
    if (!isValidNid(t.nid)) return patchTraveller(t.key, { status: 'invalid' });
    if (data.travellers.some(o => o.key !== t.key && o.nid === t.nid && o.status === 'verified'))
      return patchTraveller(t.key, { status: 'invalid' });
    patchTraveller(t.key, { status: 'loading' });
    const person = await lookupNid(t.nid);
    if (person) {
      patchTraveller(t.key, { ...fromPerson(person), key: t.key });
    } else patchTraveller(t.key, { status: 'notFound' });
  };

  // Age on the departure date against the plan's range (student 16-35) and
  // the general online limit. null = OK.
  const ageIssue = (t: Traveller): string | null => {
    if (t.status !== 'verified') return null;
    const age = ageOn(t.birthDate, parseDate(data.departDate) ?? undefined);
    if (age === null) return null;
    const min = planType.minAge;
    const max = Math.min(planType.maxAge ?? Infinity, TRAVEL_TEST_DATA.maxAge);
    if ((min !== undefined && age < min) || age > max) {
      return planType.maxAge !== undefined || min !== undefined
        ? `The ${planType.label} plan is for travellers aged ${min ?? 0} to ${planType.maxAge ?? TRAVEL_TEST_DATA.maxAge} (this traveller is ${age}). Choose another plan or replace this traveller.`
        : `Travellers over ${TRAVEL_TEST_DATA.maxAge} cannot be covered online (this traveller is ${age}). Please contact a Chaabi agency, or replace this traveller.`;
    }
    return null;
  };

  const travellersReady =
    data.travellers.length > 0 &&
    data.travellers.every(t => t.status === 'verified' && !ageIssue(t));

  // ---- Footer
  const price = estimatePrice(data);
  const blocker = !holderVerified
    ? 'Verify the policy holder first'
    : datesInvalid || !days
    ? 'Fix the trip dates'
    : !travellersReady
    ? 'Complete the travellers details'
    : null;

  return {
    planType,
    selectPlanType,
    days,
    datesInvalid,
    holder,
    holderVerified,
    setHolder,
    holderError,
    otp,
    setOtpCode,
    sendOtp,
    resendOtp,
    closeOtp,
    verifyOtp,
    isZoneAllowed,
    setHolderTravels,
    canAdd,
    canRemove,
    addTraveller,
    removeTraveller,
    patchTraveller,
    verifyTraveller,
    ageIssue,
    price,
    blocker,
  };
};

export type TripDetailsLogic = ReturnType<typeof useTripDetailsStep>;
