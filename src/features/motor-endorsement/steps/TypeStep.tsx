// 1 · Choose the policy and what to change.
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Banner, PageTitle, Pill, Section, StepScaffold, SummaryBar, useIssuanceStyles } from '@/features/motor-issuance';
import { PLAN_META, TYPE_META, TYPE_ORDER } from '../data/labels';
import { EndorsementRequest } from '../hooks/useEndorsementRequest';
import { parseDate, today } from '../logic/pricing';

const TypeStep = ({ req }: { req: EndorsementRequest }) => {
  const { policies, policy, setPolicyNumber, type, setType, setScreen } = req;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const t0 = today();

  return (
    <StepScaffold
      bar={<SummaryBar cta="Continue · Changes" disabled={!policy || !type} onPress={() => setScreen('changes')} />}
    >
      <PageTitle title="Request an" accent="endorsement." subtitle="Choose the policy you want to change." />

      <Section>
        {policies.map(p => {
          const active = p.policyNumber === policy?.policyNumber;
          const valid = (parseDate(p.endDate) ?? t0) >= t0;
          return (
            <TouchableOpacity
              key={p.policyNumber}
              disabled={!valid}
              style={[row, styles.payMethod, active && styles.payMethodActive, !valid && styles.pkgDisabled]}
              onPress={() => setPolicyNumber(p.policyNumber)}
            >
              <View style={[styles.radio, active && styles.radioOn]}>{active && <View style={styles.radioDot} />}</View>
              <View style={styles.flex1}>
                <Text style={[styles.docTitle, align]}>{`${p.vehicle} · ${p.vehicleInfo.plateNumber}`}</Text>
                <View style={[row, { flexWrap: 'wrap', gap: 4 }]}>
                  <Text style={styles.docHint}>{`${p.policyNumber} ·`}</Text>
                  <TranslatedText style={styles.docHint}>{PLAN_META[p.plan].label}</TranslatedText>
                  <Text style={styles.docHint}>{`· ${p.endDate}`}</Text>
                </View>
              </View>
              <Pill text={valid ? 'Active' : 'Expired'} tone={valid ? 'success' : 'error'} />
            </TouchableOpacity>
          );
        })}
      </Section>

      <Section title="What do you want to change?" subtitle="Every request is reviewed by underwriting and the premium is recalculated.">
        {TYPE_ORDER.map(k => {
          const m = TYPE_META[k];
          const active = k === type;
          const blocked = k === 'end_early' && !!policy?.openClaim;
          return (
            <TouchableOpacity
              key={k}
              style={[row, styles.payMethod, { alignItems: 'flex-start' }, active && styles.payMethodActive]}
              onPress={() => setType(k)}
            >
              <View style={[styles.tileIcon, active && styles.tileIconActive]}>
                <BrandIcon name={m.icon} size={18} color={active ? Colors.white : Colors.secondary} />
              </View>
              <View style={styles.flex1}>
                <TranslatedText style={[styles.docTitle, align]}>{m.label}</TranslatedText>
                <TranslatedText style={[styles.docHint, align]}>{m.hint}</TranslatedText>
                <View style={[row, { marginTop: 6 }]}>
                  {blocked ? <Pill text="Not available" tone="error" /> : <Pill text={m.note} tone="warning" />}
                </View>
              </View>
              <View style={[styles.radio, active && styles.radioOn]}>{active && <View style={styles.radioDot} />}</View>
            </TouchableOpacity>
          );
        })}
      </Section>

      <Banner tone="info" icon="info" text="Each endorsement is sent to underwriting for review and recalculation." />
    </StepScaffold>
  );
};

export default TypeStep;
