import React from 'react';
import { StyleSheet, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { CLAIMS_TEST_DATA } from '@/testData';
import { Card, InfoRow, useDir } from '@/features/claims/components/ClaimsUI';
import { coverOf, money } from '@/features/claims/utils/claimHelpers';
import type { Claim } from '@/features/claims/types';

// "Claim submitted": summary + where it is on its path (1 of 5).
const SuccessView = ({ claim }: { claim: Claim }) => {
  const { row } = useDir();
  return (
  <Card style={styles.card}>
    <View style={styles.icon}>
      <BrandIcon name="check_circle" size={widthPercentage(8)} color={brandColors.success} />
    </View>
    <TranslatedText style={styles.title}>Claim submitted</TranslatedText>
    <TranslatedText style={styles.sub}>You will get an SMS each time the status changes.</TranslatedText>

    <View style={styles.summary}>
      <InfoRow label="Claim number" value={claim.claimNo} strong />
      <InfoRow label="Policy number" value={claim.policyNo} />
      <InfoRow label="Traveller" value={claim.travellerName} />
      <InfoRow label="Incident date" value={`${claim.incidentDate} · ${claim.country}`} />
      <InfoRow label="Coverage" value={coverOf(claim.coverId).label} />
      <InfoRow label="Total amount" value={money(claim.amount)} strong />
    </View>

    <View style={[row, styles.dots]}>
      {[0, 1, 2, 3, 4].map(i => (
        <View key={i} style={[styles.dot, i === 0 && styles.dotOn]} />
      ))}
    </View>
    <TranslatedText style={styles.sub}>
      {`Expected review time: ${CLAIMS_TEST_DATA.reviewDays} working days`}
    </TranslatedText>
  </Card>
  );
};


const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingVertical: heightPercentage(3) },
  icon: {
    width: widthPercentage(15),
    height: widthPercentage(15),
    borderRadius: widthPercentage(7.5),
    backgroundColor: '#E6F5EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: brandColors.textPrimary, fontSize: widthPercentage(5), fontWeight: '700', marginTop: heightPercentage(1.5) },
  sub: { color: brandColors.textSecondary, fontSize: widthPercentage(3.2), textAlign: 'center', marginTop: heightPercentage(0.6) },
  summary: {
    alignSelf: 'stretch',
    backgroundColor: brandColors.background,
    borderRadius: widthPercentage(3),
    padding: widthPercentage(3.5),
    marginTop: heightPercentage(2),
  },
  dots: { alignSelf: 'stretch', alignItems: 'center', gap: widthPercentage(2), marginTop: heightPercentage(2) },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E3E8EE' },
  dotOn: { backgroundColor: brandColors.brandBlue },
});

export default SuccessView;
