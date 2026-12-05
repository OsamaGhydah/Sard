// A4 · Review vehicle + owner data, Bankily payment account and mandatory documents.
// States: Bankily data not matching the registry; missing documents (blocked).
import React, { useMemo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import {
  ActionButton,
  Banner,
  EDITED_TAG,
  Field,
  PageTitle,
  Pill,
  ProgressBar,
  Section,
  Select,
  SummaryBar,
  ToggleRow,
  useIssuanceStyles,
} from '../components/IssuanceUI';
import StepScaffold from '../components/StepScaffold';
import { pickFromCamera, pickFromLibrary } from '../components/pickFile';
import { REQUIRED_DOCUMENTS, VEHICLE_OPTIONS } from '../data/catalog';
import { verifyBankilyAccount } from '../api/motorIssuance.api';
import { MotorIssuance, parseDate } from '../hooks/useMotorIssuance';
import { BankilyCheck, BankilyCheckField, DocumentKey, Owner, UploadedFile, Vehicle } from '../types';

/* ---------- validation ---------- */

// Mauritanian mobile: +222 then 8 digits starting with 2, 3 or 4.
const localDigits = (p: string) => p.replace(/\D/g, '').replace(/^222/, '');
const isPhone = (p: string) => /^[234]\d{7}$/.test(localDigits(p));
const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
const ageOn = (d: Date) => {
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) age--;
  return age;
};

const validate = (v: Vehicle, o: Owner, bankilyPhone: string) => {
  const e: Partial<Record<string, string>> = {};
  if (o.fullName.trim().split(/\s+/).length < 2) e.fullName = 'Enter the full name as on the ID.';
  const dob = parseDate(o.birthDate);
  if (!dob) e.birthDate = 'Enter a valid date (dd/mm/yyyy).';
  else if (ageOn(dob) < 18) e.birthDate = 'The owner must be at least 18 years old.';
  if (!isPhone(o.phone)) e.phone = 'Enter a valid Mauritanian number (8 digits).';
  if (o.email && !isEmail(o.email)) e.email = 'Enter a valid email address.';
  const seats = Number(v.seats);
  if (!seats || seats < 1 || seats > 60) e.seats = 'Between 1 and 60.';
  const cc = Number(v.engineCc);
  if (!cc || cc < 50 || cc > 10000) e.engineCc = 'Between 50 and 10,000.';
  if (!isPhone(bankilyPhone)) e.bankilyPhone = 'Enter a valid Bankily number (8 digits).';
  return e;
};

const CHECK_LABEL: Record<BankilyCheckField, string> = {
  fullName: 'Full name',
  nationalId: 'National ID',
  phone: 'Phone number',
  birthDate: 'Date of birth',
};

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(w => w.length > 2 || /^[A-Z]/.test(w))
    .slice(0, 2)
    .map(w => w[0])
    .join('.')
    .toUpperCase();

/* ---------- step ---------- */

const VehicleReviewStep = ({ issuance }: { issuance: MotorIssuance }) => {
  const { state, update, goTo } = issuance;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const vehicle = state.vehicle!;
  const owner = state.owner!;
  const reg = state.registry;

  const [checking, setChecking] = useState(false);
  const [bankilyCheck, setBankilyCheck] = useState<BankilyCheck>();

  const setVehicle = (patch: Partial<Vehicle>) => update({ vehicle: { ...vehicle, ...patch } });
  const setOwner = (patch: Partial<Owner>) => update({ owner: { ...owner, ...patch } });
  const setDoc = (key: DocumentKey, file?: UploadedFile) => {
    if (!file) return; // picker cancelled
    update({ documents: { ...state.documents, [key]: file } });
  };

  // "Edited" pill when a value differs from what the registry returned.
  const vTag = (k: keyof Vehicle) => (reg && String(reg.vehicle[k]) !== String(vehicle[k]) ? EDITED_TAG : undefined);
  const oTag = (k: keyof Owner) => (reg && reg.owner[k] !== owner[k] ? EDITED_TAG : undefined);

  const errors = useMemo(() => validate(vehicle, owner, state.bankilyPhone), [vehicle, owner, state.bankilyPhone]);
  const err = (k: string) => errors[k];
  const hasErrors = Object.keys(errors).length > 0;

  const missing = REQUIRED_DOCUMENTS.filter(d => !state.documents[d.key]);
  const uploaded = REQUIRED_DOCUMENTS.length - missing.length;
  const total = REQUIRED_DOCUMENTS.length;

  const mismatch = bankilyCheck?.some(c => !c.match);
  const bankilyTag = state.bankilyVerified
    ? ({ text: 'Matched', tone: 'success' } as const)
    : mismatch
    ? ({ text: 'Not matched', tone: 'error' } as const)
    : undefined;

  const runBankilyCheck = async () => {
    setChecking(true);
    try {
      const res = await verifyBankilyAccount(owner, state.bankilyPhone);
      setBankilyCheck(res);
      const ok = res.every(c => c.match);
      update({ bankilyVerified: ok });
      return ok;
    } finally {
      setChecking(false);
    }
  };

  const onContinue = async () => {
    if (hasErrors || missing.length) return;
    if (state.bankilyVerified || (await runBankilyCheck())) goTo('plan');
  };

  const cta = missing.length
    ? 'Complete the documents ({done} / {total})'
    : hasErrors
    ? 'Fix the highlighted fields'
    : 'Continue · Plan';

  return (
    <StepScaffold
      bar={
        <SummaryBar
          cta={cta}
          ctaParams={{ done: String(uploaded), total: String(total) }}
          disabled={!!missing.length || hasErrors}
          loading={checking}
          onPress={onContinue}
        />
      }
    >
      <PageTitle title="Review your" accent="vehicle details." />
      <Banner tone="success" text="We fetched your details from the official registries. Take a look and correct anything needed." />

      {/* A4 state · Bankily data not matching */}
      {mismatch && (
        <Section style={styles.errorCard} title="Bankily account check" subtitle="We make sure the payment account is in your name before preparing your offer.">
          {bankilyCheck!.map(c => (
            <View key={c.field} style={[styles.checkTable, !c.match && styles.checkTableBad]}>
              <View style={[row, { justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }]}>
                <TranslatedText style={[styles.docTitle, align]}>{CHECK_LABEL[c.field]}</TranslatedText>
                <Pill text={c.match ? 'Matched' : 'Not matched'} tone={c.match ? 'success' : 'error'} />
              </View>
              <View style={[row, { justifyContent: 'space-between' }]}>
                <TranslatedText style={styles.gridLabel}>National registry (ANRPTS)</TranslatedText>
                <Text style={styles.gridValue}>{c.registry}</Text>
              </View>
              <View style={[row, { justifyContent: 'space-between' }]}>
                <TranslatedText style={styles.gridLabel}>Bankily account</TranslatedText>
                <Text style={[styles.gridValue, !c.match && { color: Colors.error }]}>{c.bankily}</Text>
              </View>
            </View>
          ))}
          <Banner tone="error" text="Your Bankily phone number differs from your registered number. The payment account must be in your name and number." />
          <ActionButton name="I updated my number in Bankily, verify again" loading={checking} onPress={onContinue} style={{ marginBottom: 8 }} />
          <TouchableOpacity
            style={[styles.secondaryBtn, { flex: 0 }]}
            onPress={() => {
              setBankilyCheck(undefined);
              update({ bankilyPhone: '', bankilyVerified: false });
            }}
          >
            <TranslatedText style={[styles.secondaryBtnText, { color: Colors.secondary }]}>Use another Bankily account</TranslatedText>
          </TouchableOpacity>
        </Section>
      )}

      {/* Vehicle */}
      <Section>
        <View style={[row, { alignItems: 'center', gap: 10, marginBottom: 12 }]}>
          <View style={styles.cardIcon}>
            <BrandIcon name="car" size={18} color={Colors.secondary} />
          </View>
          <View style={styles.flex1}>
            <Text style={[styles.cardTitle, align]}>{`${vehicle.makeModel} ${vehicle.year}`}</Text>
            <Text style={[styles.cardSubtitle, align]}>{`${vehicle.vehicleType} · ${vehicle.fuel} · ${vehicle.plateNumber}`}</Text>
          </View>
          <Pill text="From vehicle registration" tone="success" />
        </View>

        <TranslatedText style={[styles.refHeader, align]}>Vehicle reference · loaded from the registration</TranslatedText>
        {[
          ['Plate number', vehicle.plateNumber],
          ['Chassis number (VIN)', vehicle.vin],
          ['Engine number', vehicle.engineNumber],
          ['Vehicle registration number', vehicle.registrationNumber],
        ].map(([label, value]) => (
          <View key={label} style={[row, styles.refRow]}>
            <TranslatedText style={styles.infoLabel}>{label}</TranslatedText>
            <View style={[row, { alignItems: 'center', gap: 6, flexShrink: 1 }]}>
              <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
              <BrandIcon name="lock" size={14} color={Colors.iconInactive} />
            </View>
          </View>
        ))}

        <TranslatedText style={[styles.refHeader, align, { marginTop: 16, marginBottom: 10 }]}>You can edit the following fields</TranslatedText>
        <View style={[row, styles.grid]}>
          <Select label="Make and model" icon="car" value={vehicle.makeModel} options={VEHICLE_OPTIONS.makeModel} onChange={t => setVehicle({ makeModel: t })} tag={vTag('makeModel')} containerStyle={styles.half} />
          <Field label="Year of manufacture" icon="calendar" locked value={String(vehicle.year)} containerStyle={styles.half} />
          <Select label="Vehicle type" icon="car" value={vehicle.vehicleType} options={VEHICLE_OPTIONS.vehicleType} onChange={t => setVehicle({ vehicleType: t })} tag={vTag('vehicleType')} containerStyle={{ width: '100%' }} />
          <Select label="Vehicle colour" icon="car" value={vehicle.color} options={VEHICLE_OPTIONS.color} onChange={t => setVehicle({ color: t })} tag={vTag('color')} containerStyle={styles.half} />
          <Field label="Seats" icon="users" keyboardType="number-pad" maxLength={2} value={vehicle.seats} onChangeText={t => setVehicle({ seats: t.replace(/\D/g, '') })} tag={vTag('seats')} error={err('seats')} containerStyle={styles.half} />
          <Select label="Fuel type" icon="bolt" value={vehicle.fuel} options={VEHICLE_OPTIONS.fuel} onChange={t => setVehicle({ fuel: t })} tag={vTag('fuel')} containerStyle={styles.half} />
          <Field label="Engine (cc)" icon="bolt" keyboardType="number-pad" maxLength={5} value={vehicle.engineCc} onChangeText={t => setVehicle({ engineCc: t.replace(/\D/g, '') })} tag={vTag('engineCc')} error={err('engineCc')} containerStyle={styles.half} />
          <Select label="Body type" icon="car" value={vehicle.bodyType} options={VEHICLE_OPTIONS.bodyType} onChange={t => setVehicle({ bodyType: t })} tag={vTag('bodyType')} containerStyle={{ width: '100%' }} />
        </View>
      </Section>

      {/* Owner */}
      <Section>
        <View style={[row, { alignItems: 'center', gap: 10, marginBottom: 14 }]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(owner.fullName)}</Text>
          </View>
          <View style={styles.flex1}>
            <Text style={[styles.cardTitle, align]}>{owner.fullName}</Text>
            <TranslatedText style={[styles.cardSubtitle, align]}>
              From the national registry · you can edit everything except the national ID.
            </TranslatedText>
          </View>
        </View>

        <Field label="Full name" icon="user_circle" value={owner.fullName} onChangeText={t => setOwner({ fullName: t })} tag={oTag('fullName')} error={err('fullName')} />
        <View style={[row, styles.grid]}>
          <Field label="National ID" locked value={owner.nationalId} containerStyle={styles.half} />
          <Field label="Date of birth" icon="calendar" keyboardType="numbers-and-punctuation" maxLength={10} placeholder="dd/mm/yyyy" value={owner.birthDate} onChangeText={t => setOwner({ birthDate: t })} tag={oTag('birthDate')} error={err('birthDate')} containerStyle={styles.half} />
        </View>
        <Field label="Phone number" icon="phone" keyboardType="phone-pad" value={owner.phone} onChangeText={t => setOwner({ phone: t })} tag={oTag('phone')} error={err('phone')} />
        <Field label="Email" icon="mail" keyboardType="email-address" autoCapitalize="none" value={owner.email} onChangeText={t => setOwner({ email: t })} tag={oTag('email')} error={err('email')} />
        <Field label="Address" icon="globe" value={owner.address} onChangeText={t => setOwner({ address: t })} tag={oTag('address')} />

        <Field
          label="Bankily number for payment"
          icon="phone"
          keyboardType="phone-pad"
          value={state.bankilyPhone}
          onChangeText={t => {
            setBankilyCheck(undefined);
            update({ bankilyPhone: t, bankilyVerified: false });
          }}
          tag={bankilyTag}
          error={err('bankilyPhone')}
          hint="Must be a Bankily account in the owner's name."
        />

        <ToggleRow label="I am the main driver of this vehicle" value={state.isMainDriver} onChange={v => update({ isMainDriver: v })} />
        {!state.isMainDriver && (
          <Banner tone="info" icon="info" text="Upload the main driver's licence below instead of yours." />
        )}
      </Section>

      {/* Documents */}
      <Section title="Required documents *" subtitle="Needed for every package to complete your file." badge="{done} / {total}" badgeParams={{ done: String(uploaded), total: String(total) }}>
        <ProgressBar value={uploaded} total={total} />
        {missing.length > 0 && uploaded > 0 && (
          <Banner
            tone="error"
            text={missing.length === 1 ? 'One document left: {name}.' : '{count} documents left.'}
            params={{ name: missing[0].label, count: String(missing.length) }}
          />
        )}
        {REQUIRED_DOCUMENTS.map(doc => {
          const file = state.documents[doc.key];
          const title = doc.key === 'driverLicense' && !state.isMainDriver ? "Main driver's licence" : doc.label;
          return (
            <View key={doc.key} style={[row, styles.docRow, file && styles.docRowDone]}>
              <View style={[styles.docIcon, file && { backgroundColor: '#DDF0E7' }]}>
                <BrandIcon name={file ? 'check_circle' : 'file_text'} size={18} color={file ? Colors.success : Colors.textMuted} />
              </View>
              <View style={styles.flex1}>
                <TranslatedText style={[styles.docTitle, align]}>{title}</TranslatedText>
                {file ? (
                  <View style={[row, { gap: 4 }]}>
                    <TranslatedText style={[styles.docHint, styles.docHintDone]}>Uploaded</TranslatedText>
                    <Text style={[styles.docHint, styles.docHintDone]} numberOfLines={1}>{`· ${file.name}`}</Text>
                  </View>
                ) : (
                  <TranslatedText style={[styles.docHint, align]}>{doc.hint}</TranslatedText>
                )}
              </View>
              {file ? (
                <TouchableOpacity style={styles.replaceBtn} onPress={async () => setDoc(doc.key, await pickFromLibrary())}>
                  <TranslatedText style={styles.replaceText}>Replace</TranslatedText>
                </TouchableOpacity>
              ) : (
                <View style={[row, { gap: 6, alignItems: 'center' }]}>
                  <Pill text="Mandatory" tone="warning" />
                  <TouchableOpacity style={styles.iconBtn} onPress={async () => setDoc(doc.key, await pickFromCamera())}>
                    <BrandIcon name="camera" size={18} color={Colors.secondary} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.iconBtn} onPress={async () => setDoc(doc.key, await pickFromLibrary())}>
                    <BrandIcon name="upload" size={18} color={Colors.secondary} />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })}
      </Section>
    </StepScaffold>
  );
};

export default VehicleReviewStep;
