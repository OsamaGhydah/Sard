// C1 · Incident details: damaged vehicle (policy), when, what happened and
// its result, where (GPS), police report and damage photos.
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import {
  Banner,
  Field,
  PageTitle,
  Pill,
  Section,
  StepScaffold,
  SummaryBar,
  TrText,
  pickFromCamera,
  pickFromLibrary,
  useIssuanceStyles,
} from '@/features/motor-issuance';
import { getCurrentPlace } from '../api/motorClaim.api';
import { CAUSES, RESULTS_BY_CAUSE, RESULT_LABEL } from '../data/options';
import { fmtDate, MotorClaim, parseDate } from '../hooks/useMotorClaim';
import { ClaimFile } from '../types';

const MAX_PHOTOS = 6;

const IncidentStep = ({ claim }: { claim: MotorClaim }) => {
  const { data, update, policies, policy, incident, setScreen } = claim;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const [tried, setTried] = useState(false);
  const [locating, setLocating] = useState(false);
  const [editingPlace, setEditingPlace] = useState(false);
  const { errors, warnings, needsPv } = incident;
  // Date errors show right away; the rest after trying to continue.
  const err = (k: string) => (k === 'date' || tried ? errors[k] : undefined);

  const locate = async () => {
    setLocating(true);
    try {
      update({ place: await getCurrentPlace(), placeFromGps: true });
      setEditingPlace(false);
    } finally {
      setLocating(false);
    }
  };

  // Start with the current location, as in the design.
  useEffect(() => {
    if (!data.place) locate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setDay = (choice: 'today' | 'yesterday' | 'other') => {
    if (choice === 'other') return update({ dateChoice: 'other' });
    const d = new Date();
    if (choice === 'yesterday') d.setDate(d.getDate() - 1);
    update({ dateChoice: choice, date: fmtDate(d) });
  };

  const addPhoto = (file?: ClaimFile) =>
    file && update({ damagePhotos: [...data.damagePhotos, { ...file, name: `damage_${data.damagePhotos.length + 1}.jpg` }] });

  const today = new Date();
  const isExpired = (coverTo: string) => (parseDate(coverTo) ?? today) < new Date(today.toDateString());
  const results = data.cause ? RESULTS_BY_CAUSE[data.cause] : [];
  const causeLabel = CAUSES.find(c => c.key === data.cause)?.label ?? '';

  const onContinue = () => {
    setTried(true);
    if (Object.keys(errors).length === 0) setScreen('parties');
  };

  return (
    <StepScaffold bar={<SummaryBar cta="Next · Parties and liability" onPress={onContinue} />}>
      <PageTitle title="Report an" accent="incident." />

      {/* Damaged vehicle */}
      <Section title="Damaged vehicle *" subtitle="We pick the policy for you automatically.">
        {policies.map(p => {
          const active = p.policyNumber === data.policyNumber;
          const expired = isExpired(p.coverTo);
          return (
            <TouchableOpacity
              key={p.policyNumber}
              disabled={expired}
              style={[row, styles.payMethod, active && styles.payMethodActive, expired && styles.pkgDisabled]}
              onPress={() => update({ policyNumber: p.policyNumber, cover: undefined })}
            >
              <View style={[styles.radio, active && styles.radioOn]}>{active && <View style={styles.radioDot} />}</View>
              <View style={styles.flex1}>
                <Text style={[styles.docTitle, align]}>{p.vehicle}</Text>
                <Text style={[styles.docHint, align]}>{`${p.plateNumber} · ${p.policyNumber}`}</Text>
                <TranslatedText style={[styles.docHint, align]}>{p.packageName}</TranslatedText>
              </View>
              {expired ? <Pill text="Expired" tone="error" /> : (
                <View style={styles.cardIcon}>
                  <BrandIcon name="car" size={18} color={Colors.secondary} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
        {!!err('policy') && <Banner tone="error" text={errors.policy.text} />}
      </Section>

      {/* When */}
      <Section title="When did it happen? *">
        <View style={[row, { gap: 8, marginBottom: 12 }]}>
          {(['today', 'yesterday', 'other'] as const).map(c => {
            const active = data.dateChoice === c;
            return (
              <TouchableOpacity key={c} style={[row, styles.chip, { gap: 6 }, active && styles.chipActive]} onPress={() => setDay(c)}>
                <BrandIcon name="calendar" size={14} color={active ? Colors.white : Colors.textMuted} />
                <TranslatedText style={[styles.chipText, active && styles.chipTextActive]}>
                  {c === 'today' ? 'Today' : c === 'yesterday' ? 'Yesterday' : 'Other date'}
                </TranslatedText>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={[row, styles.grid]}>
          <Field
            label="Date"
            icon="calendar"
            locked={data.dateChoice !== 'other'}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            placeholder="dd/mm/yyyy"
            value={data.date}
            onChangeText={t => update({ date: t })}
            containerStyle={styles.half}
            invalid={!!err('date')}
          />
          <Field
            label="Time"
            icon="clock"
            keyboardType="numbers-and-punctuation"
            maxLength={5}
            placeholder="14:35"
            value={data.time}
            onChangeText={t => update({ time: t })}
            containerStyle={styles.half}
            invalid={!!err('date')}
          />
        </View>
        {err('date') ? (
          <Banner tone="error" text={errors.date.text} params={errors.date.params} />
        ) : policy ? (
          <Banner tone="success" text="Within the policy period ({from} – {to})." params={{ from: policy.coverFrom, to: policy.coverTo }} />
        ) : null}
        {!!warnings.date && <Banner tone="warning" text={warnings.date.text} params={warnings.date.params} />}
      </Section>

      {/* What happened */}
      <Section title="What happened? *" subtitle="The main cause of the incident.">
        <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
          {CAUSES.map(c => {
            const active = c.key === data.cause;
            return (
              <TouchableOpacity
                key={c.key}
                style={[styles.tile, { width: '31%' }, active && styles.tileActive]}
                onPress={() => {
                  const keep = data.result && RESULTS_BY_CAUSE[c.key].includes(data.result);
                  update({ cause: c.key, result: keep ? data.result : RESULTS_BY_CAUSE[c.key][0] });
                }}
              >
                <View style={[styles.tileIcon, active && styles.tileIconActive]}>
                  <BrandIcon name={c.icon} size={18} color={active ? Colors.white : Colors.secondary} />
                </View>
                <TranslatedText style={styles.tileLabel}>{c.label}</TranslatedText>
              </TouchableOpacity>
            );
          })}
        </View>
        {!!err('cause') && <TranslatedText style={[styles.errorText, align]}>{errors.cause.text}</TranslatedText>}

        {!!data.cause && (
          <>
            <TrText style={[styles.fieldLabel, align, { marginTop: 14 }]} params={{ cause: causeLabel }}>
              {'Result of the incident · linked to “{cause}”'}
            </TrText>
            <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
              {results.map(r => {
                const active = r === data.result;
                return (
                  <TouchableOpacity key={r} style={[styles.chip, { width: '48%' }, active && styles.chipActive]} onPress={() => update({ result: r })}>
                    <TranslatedText style={[styles.chipText, active && styles.chipTextActive]}>{RESULT_LABEL[r]}</TranslatedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}
      </Section>

      {/* Where */}
      <Section title="Where did it happen? *">
        {editingPlace || (!data.place && !locating) ? (
          <>
            <Field
              label="Place"
              icon="map_pin"
              placeholder="City, district, road"
              value={data.place}
              onChangeText={t => update({ place: t, placeFromGps: false })}
              error={err('place')?.text}
            />
            <TouchableOpacity onPress={locate} style={[row, { gap: 6, alignItems: 'center' }]}>
              <BrandIcon name="map_pin" size={16} color={Colors.secondary} />
              <TranslatedText style={styles.linkText}>Use my current location</TranslatedText>
            </TouchableOpacity>
          </>
        ) : (
          <View style={[row, styles.docRow, { borderStyle: 'solid', backgroundColor: '#F4F9FE', borderColor: '#C9DEF2' }]}>
            <View style={styles.docIcon}>
              {locating ? <ActivityIndicator size="small" color={Colors.secondary} /> : <BrandIcon name="globe" size={18} color={Colors.secondary} />}
            </View>
            <View style={styles.flex1}>
              {locating ? (
                <TranslatedText style={[styles.docTitle, align]}>Finding your location…</TranslatedText>
              ) : (
                <Text style={[styles.docTitle, align]}>{data.place}</Text>
              )}
              {data.placeFromGps && !locating && (
                <TranslatedText style={[styles.docHint, align]}>From your current location (GPS)</TranslatedText>
              )}
            </View>
            {!locating && (
              <TouchableOpacity onPress={() => setEditingPlace(true)}>
                <TranslatedText style={styles.linkText}>Change</TranslatedText>
              </TouchableOpacity>
            )}
          </View>
        )}
      </Section>

      {/* Police report and photos */}
      <Section title="Police report and photos">
        <Field
          label="Police report number"
          icon="file_text"
          autoCapitalize="characters"
          placeholder="PV-NKC-2026-118734"
          value={data.policeReport}
          onChangeText={t => update({ policeReport: t.toUpperCase() })}
          tag={needsPv ? { text: 'Mandatory', tone: 'warning' } : { text: 'Optional', tone: 'success' }}
          error={err('policeReport')?.text}
        />
        <View style={[row, styles.docRow, data.policeReportFile && styles.docRowDone]}>
          <View style={styles.docIcon}>
            <BrandIcon name={data.policeReportFile ? 'check_circle' : 'file_text'} size={18} color={data.policeReportFile ? Colors.success : Colors.textMuted} />
          </View>
          <View style={styles.flex1}>
            <TranslatedText style={[styles.docTitle, align]}>Police report (copy)</TranslatedText>
            {data.policeReportFile ? (
              <Text style={[styles.docHint, styles.docHintDone, align]} numberOfLines={1}>{data.policeReportFile.name}</Text>
            ) : (
              <TranslatedText style={[styles.docHint, align]}>Photo or PDF, if you have it</TranslatedText>
            )}
          </View>
          <View style={[row, { gap: 6 }]}>
            <TouchableOpacity style={styles.iconBtn} onPress={async () => { const f = await pickFromCamera(); if (f) update({ policeReportFile: f }); }}>
              <BrandIcon name="camera" size={18} color={Colors.secondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={async () => { const f = await pickFromLibrary(); if (f) update({ policeReportFile: f }); }}>
              <BrandIcon name="upload" size={18} color={Colors.secondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={[row, { justifyContent: 'space-between', alignItems: 'center', marginTop: 6, marginBottom: 8 }]}>
          <TranslatedText style={[styles.fieldLabel, { marginBottom: 0 }]}>
            {data.cause === 'theft' ? 'Photos (optional)' : 'Damage photos *'}
          </TranslatedText>
          <Text style={styles.mutedSmall}>{`${data.damagePhotos.length} / ${MAX_PHOTOS}`}</Text>
        </View>
        <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
          {data.damagePhotos.map((p, i) => (
            <View key={p.uri + i} style={{ width: '31%', aspectRatio: 1, borderRadius: 10, overflow: 'hidden' }}>
              <Image source={{ uri: p.uri }} style={{ width: '100%', height: '100%' }} />
              <TouchableOpacity
                style={{ position: 'absolute', top: 4, right: 4 }}
                onPress={() => update({ damagePhotos: data.damagePhotos.filter((_, j) => j !== i) })}
              >
                <BrandIcon name="x_circle" size={20} color={Colors.white} />
              </TouchableOpacity>
            </View>
          ))}
          {data.damagePhotos.length < MAX_PHOTOS && (
            <>
              <TouchableOpacity style={[styles.photoBox, { width: '31%', aspectRatio: 1 }]} onPress={async () => addPhoto(await pickFromCamera())}>
                <BrandIcon name="camera" size={22} color={Colors.secondary} />
                <TranslatedText style={styles.photoHint}>Camera</TranslatedText>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.photoBox, { width: '31%', aspectRatio: 1 }]} onPress={async () => addPhoto(await pickFromLibrary())}>
                <BrandIcon name="upload" size={22} color={Colors.secondary} />
                <TranslatedText style={styles.photoHint}>Gallery</TranslatedText>
              </TouchableOpacity>
            </>
          )}
        </View>
        {!!err('photos') && <TrText style={[styles.errorText, align]} params={errors.photos.params}>{errors.photos.text}</TrText>}
      </Section>

      {tried && Object.keys(errors).length > 0 && (
        <Banner tone="error" text="Complete the highlighted fields to continue." />
      )}
    </StepScaffold>
  );
};

export default IncidentStep;
