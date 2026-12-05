import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import JourneyHeader from '@/shared/ui/JourneyHeader';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { Card, IconTile, InfoRow, Note, SectionTitle, StatusBadge, useDir } from '@/features/claims/components/ClaimsUI';
import { getClaim } from '@/features/claims/api/claimsMock.api';
import { coverOf, formatAmount } from '@/features/claims/utils/claimHelpers';
import { CLAIMS_TEST_DATA } from '@/testData';
import type { Claim } from '@/features/claims/types';

type StepState = 'done' | 'current' | 'todo' | 'failed';
type TimelineStep = { title: string; sub?: string; state: StepState };

// Claim path built from the claim status and its dates.
const timeline = (c: Claim): TimelineStep[] => {
  const submitted: TimelineStep = { title: 'Claim submitted', sub: c.submittedAt, state: 'done' };
  switch (c.status) {
    case 'missingDocs':
      return [
        submitted,
        {
          title: 'Documents missing',
          sub: c.missingDoc ? `${c.missingDoc.label} · within ${c.missingDoc.dueDays} days` : undefined,
          state: 'current',
        },
        { title: 'Under review', state: 'todo' },
        { title: 'Decision', state: 'todo' },
        { title: 'Payment', sub: 'Within 48 hours of approval', state: 'todo' },
      ];
    case 'review':
      return [
        submitted,
        { title: 'Documents verified', sub: c.docsVerifiedAt, state: c.docsVerifiedAt ? 'done' : 'current' },
        {
          title: 'Under review',
          sub: 'We are checking the invoices with the service provider.',
          state: c.docsVerifiedAt ? 'current' : 'todo',
        },
        { title: 'Decision', sub: c.decisionExpected ? `Expected ${c.decisionExpected}` : undefined, state: 'todo' },
        { title: 'Payment', sub: 'Within 48 hours of approval', state: 'todo' },
      ];
    case 'paid':
      return [
        submitted,
        { title: 'Documents verified', sub: c.docsVerifiedAt, state: 'done' },
        { title: 'Under review', state: 'done' },
        { title: 'Claim approved', sub: c.decisionAt, state: 'done' },
        { title: 'Paid', sub: `${c.paidAt ?? ''} · ${c.payoutTo}`, state: 'done' },
      ];
    case 'rejected':
      return [
        submitted,
        { title: 'Documents verified', sub: c.docsVerifiedAt, state: 'done' },
        { title: 'Under review', state: 'done' },
        { title: 'Claim rejected', sub: `${c.decisionAt ?? ''} · ${c.rejectReason ?? ''}`, state: 'failed' },
      ];
  }
};

const Dot = ({ state }: { state: StepState }) =>
  state === 'done' ? (
    <View style={[styles.dot, styles.dotDone]}>
      <BrandIcon name="check" size={widthPercentage(3.6)} color="#FFFFFF" />
    </View>
  ) : state === 'failed' ? (
    <View style={[styles.dot, styles.dotFailed]}>
      <BrandIcon name="x_circle" size={widthPercentage(4)} color="#FFFFFF" />
    </View>
  ) : state === 'current' ? (
    <View style={[styles.dot, styles.dotCurrent]}>
      <View style={styles.dotInner} />
    </View>
  ) : (
    <View style={[styles.dot, styles.dotTodo]} />
  );

// Claim details (design): summary card, claim path, details.
const ClaimDetailsScreen = ({ navigation, route }: any) => {
  const { row, align } = useDir();
  const claim = getClaim(route.params?.claimNo ?? '');

  const header = (
    <JourneyHeader
      title={claim?.claimNo ?? 'Claim'}
      steps={[]}
      currentStep={0}
      onBack={() => navigation.goBack()}
    />
  );

  if (!claim) {
    return (
      <CustomLayout background="tinted" statusBarStyle="light-content" screenStyle={styles.safeArea} screenContentStyle={styles.page} Header={header}>
        <TranslatedText style={styles.missing}>This claim could not be found.</TranslatedText>
      </CustomLayout>
    );
  }

  const cover = coverOf(claim.coverId);
  const steps = timeline(claim);
  const payoutLine =
    claim.status === 'paid'
      ? `Paid to ${claim.payoutTo}`
      : claim.status === 'rejected'
      ? 'No payment'
      : `Transfer to ${claim.payoutTo} on approval`;

  return (
    <CustomLayout
      background="tinted"
      statusBarStyle="light-content"
      screenStyle={styles.safeArea}
      screenContentStyle={styles.page}
      Header={header}
    >
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Summary */}
        <View style={styles.summary}>
          <View style={[row, styles.summaryHead]}>
            <IconTile name={cover.icon} color="#FFFFFF" bg="rgba(255,255,255,0.15)" />
            <TranslatedText style={[styles.summaryTitle, align]}>{cover.label}</TranslatedText>
            <StatusBadge status={claim.status} />
          </View>
          <View style={[row, styles.amountRow]}>
            {/* Motor claims are assessed later: no amount at submission. */}
            {claim.amount > 0 ? (
              <>
                <TranslatedText style={styles.amount}>{formatAmount(claim.amount)}</TranslatedText>
                <TranslatedText style={styles.currency}>{CLAIMS_TEST_DATA.currency}</TranslatedText>
              </>
            ) : (
              <TranslatedText style={styles.currency}>Amount to be assessed</TranslatedText>
            )}
          </View>
          <TranslatedText style={[styles.payout, align]}>{payoutLine}</TranslatedText>
        </View>

        {claim.status === 'missingDocs' && claim.missingDoc && (
          <Note
            tone="warning"
            text={`Required: ${claim.missingDoc.label} · within ${claim.missingDoc.dueDays} days`}
            style={styles.gap}
          />
        )}

        {/* Timeline */}
        <Card style={styles.gap}>
          <SectionTitle title="Claim path" />
          {steps.map((s, i) => {
            const last = i === steps.length - 1;
            const lineDone = s.state === 'done' && steps[i + 1]?.state !== 'todo';
            return (
              <View key={s.title} style={[row, styles.step]}>
                <View style={styles.rail}>
                  <Dot state={s.state} />
                  {!last && <View style={[styles.line, lineDone && styles.lineDone]} />}
                </View>
                <View style={[styles.flex, styles.stepText]}>
                  <TranslatedText
                    style={[
                      styles.stepTitle,
                      align,
                      s.state === 'todo' && styles.stepTodo,
                      s.state === 'current' && styles.stepCurrent,
                      s.state === 'failed' && styles.stepFailed,
                    ]}
                  >
                    {s.title}
                  </TranslatedText>
                  {s.sub && (
                    <TranslatedText style={[styles.stepSub, align, s.state === 'current' && styles.stepSubCurrent]}>
                      {s.sub}
                    </TranslatedText>
                  )}
                </View>
              </View>
            );
          })}
        </Card>

        {/* Details */}
        <Card style={styles.gap}>
          <InfoRow label="Policy number" value={claim.policyNo} />
          {claim.kind === 'motor' ? (
            <InfoRow label="Vehicle" value={claim.vehicle} />
          ) : (
            <InfoRow label="Traveller" value={claim.travellerName} />
          )}
          <InfoRow label="Incident date" value={claim.incidentDate} />
          {claim.kind === 'motor' ? (
            <InfoRow label="Location" value={claim.place} />
          ) : (
            <InfoRow label="Country" value={claim.country} />
          )}
          <InfoRow label="Reference number" value={claim.reference} />
          <InfoRow label="Attachments" value={`${claim.attachments.length} files`} />
        </Card>
      </ScrollView>
    </CustomLayout>
  );
};

const DOT = widthPercentage(6.4);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { backgroundColor: brandColors.headerNavy },
  page: { backgroundColor: brandColors.background },
  content: { paddingHorizontal: mainpadding, paddingTop: heightPercentage(2), paddingBottom: heightPercentage(4) },
  missing: { color: brandColors.textSecondary, textAlign: 'center', marginTop: heightPercentage(10) },
  gap: { marginTop: heightPercentage(1.8) },
  summary: {
    backgroundColor: brandColors.headerNavy,
    borderRadius: widthPercentage(4),
    padding: widthPercentage(4.5),
  },
  summaryHead: { alignItems: 'center', gap: widthPercentage(3) },
  summaryTitle: { flex: 1, color: '#FFFFFF', fontSize: widthPercentage(4.3), fontWeight: '700' },
  amountRow: { alignItems: 'baseline', gap: widthPercentage(1.5), marginTop: heightPercentage(1.5) },
  amount: { color: '#FFFFFF', fontSize: widthPercentage(7.5), fontWeight: '700' },
  currency: { color: '#FFFFFF', fontSize: widthPercentage(4) },
  payout: { color: 'rgba(255,255,255,0.75)', fontSize: widthPercentage(3.1), marginTop: heightPercentage(0.5) },
  step: { gap: widthPercentage(3) },
  rail: { alignItems: 'center', width: DOT },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: brandColors.success },
  dotFailed: { backgroundColor: brandColors.error },
  dotCurrent: { backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: brandColors.brandBlue },
  dotInner: { width: DOT * 0.45, height: DOT * 0.45, borderRadius: DOT, backgroundColor: brandColors.brandBlue },
  dotTodo: { backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#D5DCE4' },
  line: { flex: 1, width: 2, backgroundColor: '#D5DCE4', marginVertical: 2, minHeight: heightPercentage(2.5) },
  lineDone: { backgroundColor: brandColors.success },
  stepText: { paddingBottom: heightPercentage(1.8) },
  stepTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(3.7), fontWeight: '700' },
  stepTodo: { color: brandColors.textSecondary, fontWeight: '400' },
  stepCurrent: { color: brandColors.brandBlue },
  stepFailed: { color: brandColors.error },
  stepSub: { color: brandColors.textSecondary, fontSize: widthPercentage(3), marginTop: 2 },
  stepSubCurrent: { color: brandColors.brandBlue },
});

export default ClaimDetailsScreen;
