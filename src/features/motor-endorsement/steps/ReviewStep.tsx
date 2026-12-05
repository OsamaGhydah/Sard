// 3 · Review and submit: requested changes (current → new), premium effect, consent.
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { Banner, InfoRow, PageTitle, Pill, Section, StepScaffold, SummaryBar, TrText, useIssuanceStyles } from '@/features/motor-issuance';
import { submitEndorsement } from '../api/endorsement.api';
import { TYPE_META, plainMoney, signedMoney } from '../data/labels';
import { EndorsementRequest } from '../hooks/useEndorsementRequest';
import { Endorsement } from '../types';

const ReviewStep = ({ req, onSubmitted }: { req: EndorsementRequest; onSubmitted: (e: Endorsement) => void }) => {
  const { type, policy, summary, diff, detail, changes, confirmed, setConfirmed } = req;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState<string>();

  const consent =
    type === 'end_early'
      ? 'I understand that cover stops on the chosen date after underwriting approves, and that it cannot be undone once the endorsement is issued.'
      : 'I confirm the information is correct and understand that the change only applies after underwriting approves and the endorsement is issued.';

  const submit = async () => {
    setSending(true);
    setFailed(undefined);
    try {
      onSubmitted(await submitEndorsement(type!, policy!, changes, diff, summary));
    } catch (e) {
      setFailed((e as { code?: string }).code === 'OPEN_CLAIM' ? 'This policy has an open claim, so it cannot be ended now.' : 'We could not send your request. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <StepScaffold
      bar={
        <SummaryBar
          priceLabel={diff < 0 ? 'Estimated refund' : 'Estimated difference'}
          price={Math.abs(diff)}
          cta="Send to underwriting"
          hint={confirmed ? undefined : 'Confirm the declaration below to send.'}
          disabled={!confirmed}
          loading={sending}
          onPress={submit}
        />
      }
    >
      <View style={[row, { justifyContent: 'space-between', alignItems: 'center' }]}>
        <View style={styles.flex1}>
          <PageTitle title="Review your" accent="request." />
        </View>
        <Pill text="Ready to submit" tone="success" />
      </View>

      <Section title="Requested changes" subtitle="Current value → new value">
        <InfoRow label="Type" value={translateKey(TYPE_META[type!].label)} />
        <InfoRow label="Policy" value={`${policy!.policyNumber} · ${policy!.vehicle}`} />
        {summary.map(s => (
          <View key={s.label} style={[row, styles.refRow]}>
            <TranslatedText style={styles.infoLabel}>{s.label}</TranslatedText>
            <View style={[row, { alignItems: 'center', gap: 6, flexShrink: 1 }]}>
              <Text style={[styles.docHint, { textDecorationLine: s.from !== '—' ? 'line-through' : 'none' }]}>{translateKey(s.from)}</Text>
              <BrandIcon name="chevron_right" size={12} color={Colors.iconInactive} />
              <Text style={styles.infoValue}>{translateKey(s.to)}</Text>
            </View>
          </View>
        ))}
      </Section>

      <Section title="Effect on the premium" subtitle="Initial estimate before recalculation.">
        {type === 'covers' && (
          <>
            <InfoRow label="Current premium (yearly)" value={plainMoney(Number(detail.current) || 0)} />
            <InfoRow label="New premium (yearly)" value={plainMoney(Number(detail.next) || 0)} />
          </>
        )}
        {type === 'end_early' && (
          <>
            <InfoRow label="Premium paid" value={plainMoney(Number(detail.paid) || 0)} />
            <InfoRow label="Days used" value={`${detail.used} / ${detail.total}`} />
          </>
        )}
        {type === 'period' && (
          <>
            <InfoRow label="Daily premium" value={plainMoney(Number(detail.daily) || 0)} />
            <InfoRow label="Extra days" value={`+ ${detail.extraDays}`} />
          </>
        )}
        <View style={[row, { justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }]}>
          <TrText style={styles.docTitle} params={{ d: String(detail.days ?? detail.unused ?? detail.extraDays ?? 0) }}>
            {diff < 0 ? 'Estimated refund' : 'Difference for {d} days'}
          </TrText>
          <Text style={[styles.summaryPrice, { color: diff < 0 ? Colors.success : Colors.primary }]}>{signedMoney(diff)}</Text>
        </View>
        {diff < 0 && (
          <Banner tone="info" icon="info" text="If underwriting confirms the refund, the amount is sent to your Bankily account after the endorsement is issued." />
        )}
        <InfoRow label="Expected response time" value={translateKey('1 – 2 working days')} />
      </Section>

      <TouchableOpacity style={[row, styles.checkRow]} onPress={() => setConfirmed(!confirmed)} activeOpacity={0.7}>
        <View style={[styles.checkbox, confirmed && styles.checkboxOn]}>
          {confirmed && <BrandIcon name="check" size={14} color={Colors.white} />}
        </View>
        <TranslatedText style={[styles.checkText, align]}>{consent}</TranslatedText>
      </TouchableOpacity>

      {!!failed && <Banner tone="error" text={failed} />}
    </StepScaffold>
  );
};

export default ReviewStep;
