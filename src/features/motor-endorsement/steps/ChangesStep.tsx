// 2 · Changes, per endorsement type:
//   covers    · plan, insured value, usage, effective date (+ photos when moving up)
//   end_early · reason, end date, proof document, pro-rata refund (blocked by an open claim)
//   period    · start locked, new end date (+1 / +3 / +6 months / custom), max 18 months
//   vehicle   · registry data locked, editable fields show the previous value, registration required
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import {
  Banner,
  EDITED_TAG,
  Field,
  PageTitle,
  Pill,
  Section,
  Select,
  StepScaffold,
  SummaryBar,
  TrText,
  pickFromCamera,
  pickFromLibrary,
  useIssuanceStyles,
} from '@/features/motor-issuance';
import { PLAN_META, PLAN_ORDER, REASONS, TYPE_META, USAGE_LABEL, plainMoney, signedMoney } from '../data/labels';
import { EDITABLE_VEHICLE, EndorsementRequest, VEHICLE_LABEL } from '../hooks/useEndorsementRequest';
import { addMonths, fmtDate, parseDate } from '../logic/pricing';
import { UploadedDoc, UsageKey, VehicleInfo } from '../types';

/* ---------- shared pieces ---------- */

const EstimateCard = ({ diff, lines }: { diff: number; lines?: { label: string; value: string }[] }) => {
  const { Colors, styles, row, align } = useIssuanceStyles();
  return (
    <View style={[styles.card, { backgroundColor: '#F4F9FE', borderColor: '#C9DEF2' }]}>
      {lines?.map(l => (
        <View key={l.label} style={[row, styles.infoRow]}>
          <TranslatedText style={styles.infoLabel}>{l.label}</TranslatedText>
          <Text style={styles.infoValue}>{l.value}</Text>
        </View>
      ))}
      <View style={[row, { justifyContent: 'space-between', alignItems: 'center', marginTop: lines?.length ? 6 : 0 }]}>
        <TranslatedText style={[styles.docTitle, align]}>
          {diff < 0 ? 'Estimated refund' : 'Estimated premium difference'}
        </TranslatedText>
        <Text style={[styles.summaryPrice, { color: diff < 0 ? Colors.success : Colors.primary }]}>{signedMoney(diff)}</Text>
      </View>
      <TranslatedText style={[styles.docHint, align]}>
        Initial estimate · underwriting recalculates the premium after you send the request.
      </TranslatedText>
    </View>
  );
};

const DocUpload = ({
  title,
  hint,
  files,
  onChange,
  max = 1,
  required,
  error,
}: {
  title: string;
  hint: string;
  files: UploadedDoc[];
  onChange: (files: UploadedDoc[]) => void;
  max?: number;
  required?: boolean;
  error?: string;
}) => {
  const { Colors, styles, row, align } = useIssuanceStyles();
  const add = (f?: UploadedDoc) => f && onChange([...files, f].slice(-max));
  return (
    <View style={{ marginBottom: 8 }}>
      {files.map((f, i) => (
        <View key={f.uri + i} style={[row, styles.docRow, styles.docRowDone]}>
          <View style={styles.docIcon}>
            <BrandIcon name="check_circle" size={18} color={Colors.success} />
          </View>
          <View style={styles.flex1}>
            <Text style={[styles.docTitle, align]} numberOfLines={1}>{f.name}</Text>
            <TranslatedText style={[styles.docHint, styles.docHintDone, align]}>Uploaded</TranslatedText>
          </View>
          <TouchableOpacity onPress={() => onChange(files.filter((_, j) => j !== i))}>
            <BrandIcon name="x_circle" size={20} color={Colors.iconInactive} />
          </TouchableOpacity>
        </View>
      ))}
      {files.length < max && (
        <View style={[row, styles.docRow, !!error && { borderColor: Colors.error }]}>
          <View style={styles.docIcon}>
            <BrandIcon name="file_text" size={18} color={Colors.textMuted} />
          </View>
          <View style={styles.flex1}>
            <TranslatedText style={[styles.docTitle, align]}>{files.length ? 'Add another document' : title}</TranslatedText>
            <TranslatedText style={[styles.docHint, align]}>{hint}</TranslatedText>
          </View>
          {required && !files.length && <Pill text="Mandatory" tone="warning" />}
          <TouchableOpacity style={styles.iconBtn} onPress={async () => add(await pickFromCamera())}>
            <BrandIcon name="camera" size={18} color={Colors.secondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={async () => add(await pickFromLibrary())}>
            <BrandIcon name="upload" size={18} color={Colors.secondary} />
          </TouchableOpacity>
        </View>
      )}
      {!!error && <TranslatedText style={[styles.errorText, align]}>{error}</TranslatedText>}
    </View>
  );
};

/* ---------- 1 · change covers ---------- */

const CoversChanges = ({ req, err }: { req: EndorsementRequest; err: (k: string) => any }) => {
  const { policy, plan, setPlan, usage, setUsage, insuredValue, setInsuredValue, valueRange, effectiveDate, setEffectiveDate, docs, setDocs, needsPhotos, diff, detail } = req;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const p = policy!;
  return (
    <>
      <Section title="Plan">
        <TrText style={[styles.cardSubtitle, align, { marginTop: -10, marginBottom: 10 }]} params={{ plan: PLAN_META[p.plan].label }}>
          {'Current plan: {plan}.'}
        </TrText>
        {PLAN_ORDER.map(k => {
          const m = PLAN_META[k];
          const active = k === plan;
          return (
            <TouchableOpacity key={k} style={[styles.pkg, active && styles.pkgActive]} onPress={() => setPlan(k)}>
              <View style={[row, { alignItems: 'center', gap: 10 }]}>
                <View style={[styles.radio, active && styles.radioOn]}>{active && <View style={styles.radioDot} />}</View>
                <View style={styles.flex1}>
                  <TranslatedText style={[styles.docTitle, align]}>{m.label}</TranslatedText>
                  <TranslatedText style={[styles.docHint, align]}>{m.hint}</TranslatedText>
                </View>
                {k === p.plan ? <Pill text="Current" tone="success" /> : active ? <Pill text="New" tone="warning" /> : null}
              </View>
              <View style={[row, { flexWrap: 'wrap', marginTop: 6 }]}>
                {m.includes.map(inc => (
                  <View key={inc} style={[row, styles.pkgInclude, { width: '50%' }]}>
                    <BrandIcon name="check_circle" size={13} color={Colors.success} />
                    <TranslatedText style={[styles.pkgIncludeText, styles.flex1, align]}>{inc}</TranslatedText>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          );
        })}
        {needsPhotos && (
          <>
            <Banner tone="warning" icon="camera" text="Moving to the theft and fire or comprehensive plan requires photos of the vehicle from all four sides. You don't need them to lower your cover." />
            <DocUpload title="Vehicle photos (4 sides)" hint="Front, rear, right and left" files={docs} onChange={setDocs} max={4} required error={err('photos')} />
          </>
        )}
      </Section>

      <Section title="Vehicle value (insured value)">
        <Field
          label="New insured value (MRU)"
          required
          icon="credit_card"
          keyboardType="number-pad"
          value={insuredValue ? Number(insuredValue.replace(/\D/g, '')).toLocaleString('en-US') : ''}
          onChangeText={t => setInsuredValue(t.replace(/\D/g, ''))}
          hint={valueRange ? 'Current value: {current}.' : undefined}
          error={err('insuredValue')?.text}
          params={err('insuredValue')?.params ?? { current: plainMoney(p.insuredValue) }}
          locked={plan === 'liability'}
        />
      </Section>

      <Section title="Vehicle usage">
        <TrText style={[styles.cardSubtitle, align, { marginTop: -10, marginBottom: 10 }]} params={{ usage: USAGE_LABEL[p.usage] }}>
          {'Current usage: {usage}.'}
        </TrText>
        <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
          {(Object.keys(USAGE_LABEL) as UsageKey[]).map(u => {
            const active = u === usage;
            return (
              <TouchableOpacity key={u} style={[styles.chip, { width: '48%' }, active && styles.chipActive]} onPress={() => setUsage(u)}>
                <TranslatedText style={[styles.chipText, active && styles.chipTextActive]}>{USAGE_LABEL[u]}</TranslatedText>
              </TouchableOpacity>
            );
          })}
        </View>
      </Section>

      <Section title="Effective date of the change *">
        <Field
          label="Effective date"
          icon="calendar"
          keyboardType="numbers-and-punctuation"
          maxLength={10}
          placeholder="dd/mm/yyyy"
          value={effectiveDate}
          onChangeText={setEffectiveDate}
          error={err('effectiveDate')?.text}
          hint="Cannot be before today."
        />
      </Section>

      <EstimateCard
        diff={diff}
        lines={[
          { label: 'Current premium (yearly)', value: plainMoney(Number(detail.current) || 0) },
          { label: 'New premium (yearly)', value: plainMoney(Number(detail.next) || 0) },
        ]}
      />
    </>
  );
};

/* ---------- 2 · end early ---------- */

const EndEarlyChanges = ({ req, err }: { req: EndorsementRequest; err: (k: string) => any }) => {
  const { policy, reason, setReason, endDate, setEndDate, docs, setDocs, diff, detail } = req;
  const { styles, row, align } = useIssuanceStyles();
  const p = policy!;

  if (p.openClaim) {
    return (
      <Section style={styles.errorCard} title="Not available right now">
        <Banner
          tone="error"
          text="This policy cannot be ended now because of an open claim ({claim} · under review). You can request it once the claim is closed or withdrawn."
          params={{ claim: p.openClaim }}
        />
      </Section>
    );
  }

  const proof = REASONS.find(r => r.key === reason)?.proof;
  return (
    <>
      <Section title="Reason for ending *">
        <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
          {REASONS.map(r => {
            const active = r.key === reason;
            return (
              <TouchableOpacity key={r.key} style={[styles.chip, { width: '48%' }, active && styles.chipActive]} onPress={() => setReason(r.key)}>
                <TranslatedText style={[styles.chipText, active && styles.chipTextActive]}>{r.label}</TranslatedText>
              </TouchableOpacity>
            );
          })}
        </View>
        {!!err('reason') && <TranslatedText style={[styles.errorText, align]}>{err('reason').text}</TranslatedText>}
      </Section>

      <Section title="End date *">
        <View style={[row, styles.grid]}>
          <Field label="Current end of cover" locked value={p.endDate} containerStyle={styles.half} />
          <Field
            label="New end of cover"
            icon="calendar"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            placeholder="dd/mm/yyyy"
            value={endDate}
            onChangeText={setEndDate}
            containerStyle={styles.half}
            invalid={!!err('endDate')}
          />
        </View>
        {err('endDate') ? (
          <TrText style={[styles.errorText, align, { marginTop: -8 }]} params={err('endDate').params}>{err('endDate').text}</TrText>
        ) : (
          <TrText style={[styles.hintText, align, { marginTop: -8 }]} params={{ today: fmtDate(new Date()) }}>
            {'Earliest possible date: today, {today}.'}
          </TrText>
        )}
      </Section>

      <Section title="Proof document *" subtitle={proof ?? 'Required depending on the reason.'}>
        <DocUpload title="Proof document" hint="PDF, JPG or PNG · up to 10 MB" files={docs} onChange={setDocs} max={3} required error={err('docs')?.text} />
      </Section>

      <EstimateCard
        diff={diff}
        lines={[
          { label: 'Premium paid', value: plainMoney(Number(detail.paid) || 0) },
          { label: 'Days used', value: `${detail.used ?? 0} / ${detail.total ?? 365}` },
          { label: 'Unused days', value: String(detail.unused ?? 0) },
        ]}
      />
      <Banner tone="warning" icon="info" text="Cover stops on the chosen date once underwriting approves. An early end cannot be undone after it is issued." />
    </>
  );
};

/* ---------- 3 · change period ---------- */

const PeriodChanges = ({ req, err }: { req: EndorsementRequest; err: (k: string) => any }) => {
  const { policy, newEndDate, setNewEndDate, diff, detail } = req;
  const { styles, row, align } = useIssuanceStyles();
  const p = policy!;
  const oldEnd = parseDate(p.endDate)!;
  const [custom, setCustom] = useState(false);
  const presets = [1, 3, 6].map(n => ({ n, date: fmtDate(addMonths(oldEnd, n)) }));

  return (
    <>
      <Section title="New dates">
        <Banner tone="info" icon="info" text="The policy has started: its start date is locked and only the end date can change." />
        <View style={[row, styles.grid]}>
          <Field label="Start date" locked value={p.startDate} hint="Cannot change after cover starts" containerStyle={styles.half} />
          <Field label="Current end date" locked value={p.endDate} containerStyle={styles.half} />
        </View>

        <TranslatedText style={[styles.fieldLabel, align]}>New end date *</TranslatedText>
        <View style={[row, { flexWrap: 'wrap', gap: 8, marginBottom: 12 }]}>
          {presets.map(pr => {
            const active = !custom && newEndDate === pr.date;
            return (
              <TouchableOpacity
                key={pr.n}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => {
                  setCustom(false);
                  setNewEndDate(pr.date);
                }}
              >
                <TrText style={[styles.chipText, active && styles.chipTextActive]} params={{ n: String(pr.n) }}>
                  {pr.n === 1 ? '+ 1 month' : '+ {n} months'}
                </TrText>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity style={[styles.chip, styles.chipOther, custom && styles.chipActive]} onPress={() => setCustom(true)}>
            <TranslatedText style={[styles.chipText, custom ? styles.chipTextActive : styles.chipOtherText]}>Custom date</TranslatedText>
          </TouchableOpacity>
        </View>
        {custom && (
          <Field
            label="New end date"
            icon="calendar"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            placeholder="dd/mm/yyyy"
            value={newEndDate}
            onChangeText={setNewEndDate}
            invalid={!!err('newEndDate')}
          />
        )}
        {err('newEndDate') ? (
          <TrText style={[styles.errorText, align]} params={err('newEndDate').params}>{err('newEndDate').text}</TrText>
        ) : detail.extraDays ? (
          <TrText style={[styles.hintText, align]} params={{ m: String(detail.totalMonths), d: String(detail.totalDays) }}>
            {'New length {m} months ({d} days) · maximum allowed 18 months.'}
          </TrText>
        ) : null}
      </Section>

      {!!detail.extraDays && (
        <EstimateCard
          diff={diff}
          lines={[
            { label: 'Extra days', value: `+ ${detail.extraDays}` },
            { label: 'Daily premium', value: plainMoney(Number(detail.daily) || 0) },
          ]}
        />
      )}
    </>
  );
};

/* ---------- 4 · vehicle info ---------- */

const VehicleChanges = ({ req, err }: { req: EndorsementRequest; err: (k: string) => any }) => {
  const { policy, vehicle, setVehicle, docs, setDocs, vehiclePhoto, setVehiclePhoto, diff, detail } = req;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const p = policy!;
  const opts = MOTOR_TEST_DATA_OPTIONS;
  const valueOf = (k: keyof VehicleInfo) => (vehicle[k] ?? p.vehicleInfo[k]) as string;
  const edited = (k: keyof VehicleInfo) => vehicle[k] !== undefined && vehicle[k] !== p.vehicleInfo[k];
  const set = (k: keyof VehicleInfo, v: string) => setVehicle({ ...vehicle, [k]: v });
  const prev = (k: keyof VehicleInfo) => (edited(k) ? 'Previous: {v}' : undefined);

  return (
    <>
      <Section title="Data from the vehicle registry">
        <Banner tone="info" icon="lock" text="Locked · changing the plate or chassis number means a new vehicle and needs a new policy." />
        {(['plateNumber', 'vin', 'registrationNumber', 'engineNumber'] as const).map(k => (
          <View key={k} style={[row, styles.refRow]}>
            <TranslatedText style={styles.infoLabel}>{VEHICLE_LABEL[k]}</TranslatedText>
            <View style={[row, { alignItems: 'center', gap: 6 }]}>
              <Text style={styles.infoValue}>{p.vehicleInfo[k]}</Text>
              <BrandIcon name="lock" size={14} color={Colors.iconInactive} />
            </View>
          </View>
        ))}
      </Section>

      <Section title="Editable data" subtitle="Change only what changed; the previous value shows under each edited field.">
        {EDITABLE_VEHICLE.map(k =>
          k === 'seats' || k === 'engineCc' ? (
            <Field
              key={k}
              label={VEHICLE_LABEL[k]}
              icon={k === 'seats' ? 'users' : 'bolt'}
              keyboardType="number-pad"
              maxLength={k === 'seats' ? 2 : 5}
              value={valueOf(k)}
              onChangeText={t => set(k, t.replace(/\D/g, ''))}
              tag={edited(k) ? EDITED_TAG : undefined}
              error={err(k)?.text}
              hint={
                k === 'engineCc' && edited(k)
                  ? 'Previous: {v} · an engine change may affect the premium'
                  : prev(k)
              }
              params={{ v: String(p.vehicleInfo[k]) }}
            />
          ) : (
            <View key={k}>
              <Select
                label={VEHICLE_LABEL[k]}
                icon="car"
                value={valueOf(k)}
                options={opts[k as keyof typeof opts] ?? []}
                onChange={v => set(k, v)}
                tag={edited(k) ? EDITED_TAG : undefined}
              />
              {edited(k) && (
                <TrText style={[styles.hintText, align, { marginTop: -10, marginBottom: 10 }]} params={{ v: String(p.vehicleInfo[k]) }}>
                  {'Previous: {v}'}
                </TrText>
              )}
            </View>
          ),
        )}
        {!!detail.engineChanged && <Banner tone="warning" icon="info" text="Engine capacity effect: + 8% on the damage premium." />}
      </Section>

      <Section title="Required documents" subtitle="The updated vehicle registration is mandatory for any change.">
        <DocUpload title="Updated vehicle registration · both sides" hint="PDF, JPG or PNG" files={docs} onChange={setDocs} max={2} required error={err('docs')?.text} />
        <DocUpload
          title="Vehicle photo after the change"
          hint="Optional · speeds up the review"
          files={vehiclePhoto ? [vehiclePhoto] : []}
          onChange={f => setVehiclePhoto(f[0])}
        />
      </Section>

      <EstimateCard diff={diff} lines={[{ label: 'Days left', value: String(detail.days ?? 0) }]} />
    </>
  );
};

// Options for the vehicle selects (same lists as issuance).
const MOTOR_TEST_DATA_OPTIONS: Partial<Record<keyof VehicleInfo, string[]>> = {
  vehicleType: ['Private car', 'Pickup (light)', 'Van', 'Truck', 'Bus', 'Motorcycle'],
  makeModel: ['Toyota Hilux', 'Toyota Land Cruiser', 'Toyota Corolla', 'Hyundai Accent', 'Hyundai Tucson', 'Kia Sportage', 'Nissan Navara', 'Peugeot 301'],
  bodyType: ['Sedan', 'Hatchback', 'SUV', 'Single cab', 'Double cab', 'Van'],
  color: ['White', 'Black', 'Silver', 'Grey', 'Blue', 'Red', 'Beige', 'Green'],
  fuel: ['Petrol', 'Diesel', 'Hybrid', 'Electric'],
};

/* ---------- step ---------- */

const ChangesStep = ({ req }: { req: EndorsementRequest }) => {
  const { type, errors, setScreen, policy } = req;
  const { styles, align } = useIssuanceStyles();
  const [tried, setTried] = useState(false);
  const err = (k: string) => (tried || k === 'insuredValue' || k === 'newEndDate' || k === 'endDate' ? errors[k] : undefined);
  const blocked = !!errors.blocked;

  const onContinue = () => {
    setTried(true);
    if (Object.keys(errors).length === 0) setScreen('review');
  };

  return (
    <StepScaffold
      bar={
        blocked ? (
          <SummaryBar cta="Back" onPress={() => setScreen('type')} />
        ) : (
          <SummaryBar cta="Continue · Review" onPress={onContinue} />
        )
      }
    >
      <PageTitle title={TYPE_META[type!].label} />
      {policy && (
        <TrText style={[styles.pageSubtitle, align, { marginTop: -8, marginBottom: 12 }]} params={{ p: policy.policyNumber, v: policy.vehicle, from: policy.startDate, to: policy.endDate }}>
          {'{p} · {v} · {from} – {to}'}
        </TrText>
      )}
      {type === 'covers' && <CoversChanges req={req} err={err} />}
      {type === 'end_early' && <EndEarlyChanges req={req} err={err} />}
      {type === 'period' && <PeriodChanges req={req} err={err} />}
      {type === 'vehicle' && <VehicleChanges req={req} err={err} />}
      {tried && !!errors.nothing && <Banner tone="error" text={errors.nothing.text} />}
      {tried && !errors.nothing && Object.keys(errors).length > 0 && !blocked && (
        <Banner tone="error" text="Complete the highlighted fields to continue." />
      )}
    </StepScaffold>
  );
};

export default ChangesStep;
