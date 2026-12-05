import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { Card, IconTile, InfoRow, Note, StatusBadge, useDir } from '@/features/claims/components/ClaimsUI';
import { coverOf, money } from '@/features/claims/utils/claimHelpers';
import type { Claim } from '@/features/claims/types';

// One claim in the list: cover, number, status, key facts.
const ClaimCard = ({ claim, onPress }: { claim: Claim; onPress: () => void }) => {
  const { row, align } = useDir();
  const cover = coverOf(claim.coverId);
  const warn = claim.status === 'missingDocs';
  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
      <Card style={[styles.card, warn && styles.cardWarn]}>
        <View style={[row, styles.head]}>
          <IconTile name={cover.icon} />
          <View style={styles.flex}>
            <TranslatedText style={[styles.title, align]}>{cover.label}</TranslatedText>
            <TranslatedText style={[styles.no, align]}>{claim.claimNo}</TranslatedText>
          </View>
          <StatusBadge status={claim.status} />
        </View>
        <View style={styles.rows}>
          {claim.kind === 'motor' ? (
            <InfoRow label="Vehicle" value={claim.vehicle ?? ''} />
          ) : (
            <InfoRow label="Traveller" value={claim.travellerName} />
          )}
          <InfoRow label="Policy number" value={claim.policyNo} />
          <InfoRow label="Incident date" value={claim.incidentDate} />
          {claim.amount > 0 && <InfoRow label="Total amount" value={money(claim.amount)} strong />}
        </View>
        {warn && claim.missingDoc && (
          <Note
            tone="warning"
            text={`Required: ${claim.missingDoc.label} · within ${claim.missingDoc.dueDays} days`}
            style={styles.note}
          />
        )}
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { marginBottom: heightPercentage(1.5) },
  cardWarn: { borderColor: '#F2D9A8' },
  head: { alignItems: 'center', gap: widthPercentage(3), marginBottom: heightPercentage(1.2) },
  title: { color: brandColors.textPrimary, fontSize: widthPercentage(4.1), fontWeight: '700' },
  no: { color: brandColors.brandBlue, fontSize: widthPercentage(3), marginTop: 2 },
  rows: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E3E8EE', paddingTop: heightPercentage(0.8) },
  note: { marginTop: heightPercentage(1.2) },
});

export default ClaimCard;
