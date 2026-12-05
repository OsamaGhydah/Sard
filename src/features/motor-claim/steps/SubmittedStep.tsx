// C4 · Claim submitted: claim number, what happens next, links to the claim.
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { ActionButton, Section, StepScaffold, TrText, useIssuanceStyles } from '@/features/motor-issuance';
import type { Claim } from '@/features/claims';

type Props = { claim: Claim; onOpenClaim: () => void; onHome: () => void };

const SubmittedStep = ({ claim, onOpenClaim, onHome }: Props) => {
  const { Colors, styles, row, align } = useIssuanceStyles();
  const steps = [
    { title: 'Claim submitted', sub: claim.submittedAt, done: true },
    { title: 'Documents check', sub: 'Within one working day', active: true },
    { title: 'Expert assessment of the damage' },
    { title: 'Decision and payment', sub: claim.decisionExpected },
  ];
  return (
    <StepScaffold>
      <View style={styles.successIconOuter}>
        <View style={styles.successIconInner}>
          <BrandIcon name="check" size={28} color={Colors.white} />
        </View>
      </View>
      <TranslatedText style={styles.centerTitle}>Your claim was submitted</TranslatedText>
      <TrText style={[styles.centerSub, { marginBottom: 16 }]} params={{ no: claim.claimNo }}>
        {'Claim number {no}. We will notify you at every update.'}
      </TrText>

      <Section title="What happens next">
        {steps.map((s, i) => (
          <View key={s.title} style={[row, styles.tlRow]}>
            <View style={styles.tlRail}>
              <View style={[styles.tlDot, s.done && styles.tlDotDone, s.active && styles.tlDotActive]}>
                {s.done ? (
                  <BrandIcon name="check" size={12} color={Colors.white} />
                ) : s.active ? (
                  <BrandIcon name="clock" size={12} color={Colors.secondary} />
                ) : null}
              </View>
              {i < steps.length - 1 && <View style={[styles.tlLine, s.done && styles.tlLineDone]} />}
            </View>
            <View style={[styles.flex1, { paddingBottom: 12 }]}>
              <TranslatedText style={[styles.tlTitle, align, !s.done && !s.active && styles.tlTitleMuted]}>{s.title}</TranslatedText>
              {!!s.sub &&
                (i === 1 ? (
                  <TranslatedText style={[styles.tlSub, align, styles.tlSubActive]}>{s.sub}</TranslatedText>
                ) : (
                  <Text style={[styles.tlSub, align]}>{s.sub}</Text>
                ))}
            </View>
          </View>
        ))}
      </Section>

      <ActionButton name="Track my claim" onPress={onOpenClaim} style={{ marginBottom: 10 }} />
      <TouchableOpacity style={[styles.secondaryBtn, { flex: 0 }]} onPress={onHome}>
        <TranslatedText style={styles.secondaryBtnText}>Back to home</TranslatedText>
      </TouchableOpacity>
    </StepScaffold>
  );
};

export default SubmittedStep;
