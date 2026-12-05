// C2 · Parties and liability.
// C2a: the other party was damaged (third party).  C2b: I / my vehicle was damaged.
// Liability: on us (100%) · shared (company share) · on the other party (0%).
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { MOTOR_CLAIM_TEST_DATA as T } from '@/testData';
import {
  Banner,
  Field,
  PageTitle,
  Pill,
  Section,
  Segmented,
  Select,
  StepScaffold,
  SummaryBar,
  useIssuanceStyles,
} from '@/features/motor-issuance';
import { COVERS, DAMAGE_TYPES, LIABILITY_OPTIONS, PARTY_TYPES } from '../data/options';
import { MotorClaim } from '../hooks/useMotorClaim';
import { DamagedParty, Liability, PartyType } from '../types';

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('.').toUpperCase();

const PartiesStep = ({ claim }: { claim: MotorClaim }) => {
  const { data, update, parties: errors, hasParties, availableCovers, setScreen } = claim;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const [tried, setTried] = useState(false);
  const [editingOwner, setEditingOwner] = useState(false);
  const err = (k: string) => (tried ? errors[k]?.text : undefined);

  // Suggested cover follows who was damaged: someone else → liability, me → vehicle damage.
  const suggested =
    data.party === 'other' || !hasParties
      ? hasParties ? 'motor_tpl' : 'motor_collision'
      : 'motor_collision';

  const chooseParty = (party: DamagedParty) => {
    const cover = party === 'other' ? 'motor_tpl' : 'motor_collision';
    update({
      party,
      cover: availableCovers.includes(cover) ? cover : data.cover,
      damageTypes: data.damageTypes.length ? data.damageTypes : ['vehicle'],
    });
  };

  const insuranceRequired = !!data.liability && data.liability !== 'us';
  const showInsurance = data.showOtherInsurance || insuranceRequired;

  const onContinue = () => {
    setTried(true);
    if (Object.keys(errors).length === 0) setScreen('review');
  };

  return (
    <StepScaffold bar={<SummaryBar cta="Next · Review" onPress={onContinue} />}>
      <PageTitle title="Parties and" accent="liability." />

      {/* Cover claimed */}
      <Section title="Cover you are claiming on *" subtitle="Only the covers that match the cause of the incident.">
        {COVERS.map(c => {
          const active = c.key === data.cover;
          const inPolicy = availableCovers.includes(c.key);
          return (
            <TouchableOpacity
              key={c.key}
              disabled={!inPolicy}
              style={[row, styles.payMethod, active && styles.payMethodActive, !inPolicy && styles.pkgDisabled]}
              onPress={() => update({ cover: c.key })}
            >
              <View style={[styles.radio, active && styles.radioOn]}>{active && <View style={styles.radioDot} />}</View>
              <View style={styles.flex1}>
                <TranslatedText style={[styles.docTitle, align]}>{c.label}</TranslatedText>
                <TranslatedText style={[styles.docHint, align]}>{c.hint}</TranslatedText>
              </View>
              {!inPolicy ? (
                <Pill text="Not in your policy" tone="error" />
              ) : c.key === suggested ? (
                <Pill text="Suggested" tone="success" />
              ) : null}
              <View style={styles.cardIcon}>
                <BrandIcon name={c.icon} size={18} color={inPolicy ? Colors.secondary : Colors.iconInactive} />
              </View>
            </TouchableOpacity>
          );
        })}
        {!!err('cover') && <TranslatedText style={[styles.errorText, align]}>{errors.cover.text}</TranslatedText>}
      </Section>

      {hasParties ? (
        <>
          {/* Damaged party */}
          <Section title="Damaged party *" subtitle="Who owns the damage?">
            <View style={[row, { gap: 10 }]}>
              {([
                { key: 'me', label: 'Me / my vehicle', hint: 'Beneficiary', icon: 'user_circle' },
                { key: 'other', label: 'Other party', hint: 'Third party', icon: 'users' },
              ] as const).map(p => {
                const active = data.party === p.key;
                return (
                  <TouchableOpacity key={p.key} style={[styles.tile, styles.flex1, active && styles.tileActive]} onPress={() => chooseParty(p.key)}>
                    <View style={[styles.tileIcon, active && styles.tileIconActive]}>
                      <BrandIcon name={p.icon} size={18} color={active ? Colors.white : Colors.secondary} />
                    </View>
                    <TranslatedText style={styles.tileLabel}>{p.label}</TranslatedText>
                    <TranslatedText style={styles.tileHint}>{p.hint}</TranslatedText>
                  </TouchableOpacity>
                );
              })}
            </View>
            {!!err('party') && <TranslatedText style={[styles.errorText, align]}>{errors.party.text}</TranslatedText>}

            {/* C2b · me: owner auto-filled */}
            {data.party === 'me' && (
              <View style={[row, styles.docRow, { borderStyle: 'solid', marginTop: 12, backgroundColor: '#F4F9FE', borderColor: '#C9DEF2' }]}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials(T.owner.fullName)}</Text>
                </View>
                <View style={styles.flex1}>
                  <Text style={[styles.docTitle, align]}>{T.owner.fullName}</Text>
                  <Text style={[styles.docHint, align]}>{T.owner.phone}</Text>
                  <View style={[row, { marginTop: 4 }]}>
                    <Pill text="Auto-filled" tone="success" />
                  </View>
                </View>
                <TouchableOpacity onPress={() => setEditingOwner(e => !e)}>
                  <TranslatedText style={styles.linkText}>{editingOwner ? 'Done' : 'Edit'}</TranslatedText>
                </TouchableOpacity>
              </View>
            )}
            {data.party === 'me' && editingOwner && (
              <Banner tone="info" icon="info" text="To change your name or phone, update your profile. The claim uses your verified details." />
            )}

            {/* C2a · other party */}
            {data.party === 'other' && (
              <View style={{ marginTop: 12 }}>
                <Field label="Party or entity name" required icon="user_circle" value={data.otherName} onChangeText={t => update({ otherName: t })} error={err('otherName')} />
                <Field label="Phone number" required icon="phone" keyboardType="phone-pad" placeholder="+222 46 12 33 90" value={data.otherPhone} onChangeText={t => update({ otherPhone: t })} error={err('otherPhone')} />
                <TranslatedText style={[styles.fieldLabel, align]}>Party type</TranslatedText>
                <Segmented<PartyType> value={data.otherType} options={PARTY_TYPES} onChange={v => update({ otherType: v })} />
              </View>
            )}

            {/* Other party's insurance: optional, required for recourse */}
            {data.party && (
              <View style={{ marginTop: 4 }}>
                <View style={[row, { justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }]}>
                  <TranslatedText style={[styles.docTitle, align]}>
                    {insuranceRequired ? "Other party's insurance *" : "Other party's insurance (optional)"}
                  </TranslatedText>
                  {!insuranceRequired && (
                    <TouchableOpacity onPress={() => update({ showOtherInsurance: !data.showOtherInsurance })}>
                      <TranslatedText style={styles.linkText}>{data.showOtherInsurance ? 'Hide' : 'Add'}</TranslatedText>
                    </TouchableOpacity>
                  )}
                </View>
                {showInsurance && (
                  <>
                    <Select label="Insurance company" icon="search" value={data.otherInsurer} options={T.insurers} onChange={v => update({ otherInsurer: v })} />
                    {!!err('otherInsurer') && <TranslatedText style={[styles.errorText, align, { marginTop: -8, marginBottom: 8 }]}>{errors.otherInsurer.text}</TranslatedText>}
                    <Field label="Party's policy number" icon="file_text" autoCapitalize="characters" placeholder="TP-2026-551203" value={data.otherPolicy} onChangeText={t => update({ otherPolicy: t.toUpperCase() })} error={err('otherPolicy')} />
                    <View style={[row, styles.grid]}>
                      <Field label="Expiry date" icon="calendar" keyboardType="numbers-and-punctuation" maxLength={10} placeholder="dd/mm/yyyy" value={data.otherPolicyExpiry} onChangeText={t => update({ otherPolicyExpiry: t })} containerStyle={styles.half} />
                      <Select label="Nationality" icon="globe" value={data.otherNationality} options={T.nationalities} onChange={v => update({ otherNationality: v })} containerStyle={styles.half} />
                    </View>
                  </>
                )}
              </View>
            )}
          </Section>
        </>
      ) : (
        <Banner tone="info" icon="info" text="No other party for this type of incident: the claim is on your own policy." />
      )}

      {/* Damage type */}
      <Section title="Type of damage *" subtitle="You can choose more than one.">
        <View style={[row, { gap: 8 }]}>
          {DAMAGE_TYPES.map(d => {
            const active = data.damageTypes.includes(d.key);
            return (
              <TouchableOpacity
                key={d.key}
                style={[row, styles.chip, styles.flex1, { gap: 6 }, active && styles.chipActive]}
                onPress={() =>
                  update({
                    damageTypes: active ? data.damageTypes.filter(x => x !== d.key) : [...data.damageTypes, d.key],
                  })
                }
              >
                <BrandIcon name={d.icon} size={14} color={active ? Colors.white : Colors.textMuted} />
                <TranslatedText style={[styles.chipText, active && styles.chipTextActive]}>{d.label}</TranslatedText>
              </TouchableOpacity>
            );
          })}
        </View>
        {!!err('damageTypes') && <TranslatedText style={[styles.errorText, align]}>{errors.damageTypes.text}</TranslatedText>}
      </Section>

      {/* Liability */}
      {hasParties && (
        <Section title="Liability *">
          <Segmented<Liability>
            value={data.liability as Liability}
            options={LIABILITY_OPTIONS}
            onChange={v => update({ liability: v })}
          />
          {!!err('liability') && <TranslatedText style={[styles.errorText, align, { marginTop: -8 }]}>{errors.liability.text}</TranslatedText>}
          {data.liability === 'shared' && (
            <View>
              <TranslatedText style={[styles.fieldLabel, align]}>Company share of liability</TranslatedText>
              <View style={[row, { alignItems: 'center', gap: 10 }]}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => update({ sharePct: Math.max(10, data.sharePct - 10) })}>
                  <BrandIcon name="minus" size={16} color={Colors.secondary} />
                </TouchableOpacity>
                <View style={[styles.progressTrack, styles.flex1, { marginBottom: 0 }]}>
                  <View style={[styles.progressFill, { width: `${data.sharePct}%`, backgroundColor: Colors.primary }]} />
                </View>
                <TouchableOpacity style={styles.iconBtn} onPress={() => update({ sharePct: Math.min(90, data.sharePct + 10) })}>
                  <BrandIcon name="plus" size={16} color={Colors.secondary} />
                </TouchableOpacity>
                <View style={[styles.chip, { minWidth: 56, flexGrow: 0 }]}>
                  <Text style={styles.chipText}>{`${data.sharePct}%`}</Text>
                </View>
              </View>
            </View>
          )}
          {data.liability === 'others' && (
            <Banner tone="info" icon="info" text="The other party is fully liable: we will claim from their insurer, so their insurance details are required." />
          )}
        </Section>
      )}

      {tried && Object.keys(errors).length > 0 && <Banner tone="error" text="Complete the highlighted fields to continue." />}
    </StepScaffold>
  );
};

export default PartiesStep;
