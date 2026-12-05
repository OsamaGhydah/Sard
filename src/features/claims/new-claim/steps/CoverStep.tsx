import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { CLAIMS_TEST_DATA } from '@/testData';
import { BORDER, Card, IconTile, Note, SectionTitle, useDir } from '@/features/claims/components/ClaimsUI';
import { initials } from '@/features/claims/utils/claimHelpers';
import { coverOfData, NewClaimStepProps } from '../useNewClaim';

// Step 1: which cover (only the policy's covers) and which traveller.
const CoverStep = ({ data, update }: NewClaimStepProps) => {
  const { row, align } = useDir();
  const { policy } = CLAIMS_TEST_DATA;
  const cover = coverOfData(data);

  return (
    <>
      <Card>
        <SectionTitle title="Coverage" required subtitle="Only the covers included in your policy." />
        <View style={[row, styles.grid]}>
          {policy.covers.map(c => {
            const on = c.id === data.coverId;
            return (
              <TouchableOpacity
                key={c.id}
                activeOpacity={0.85}
                // Another cover asks for other documents: start them again.
                onPress={() => update(d => ({ coverId: c.id, attachments: d.coverId === c.id ? d.attachments : [] }))}
                style={[styles.tile, on && styles.tileOn]}
              >
                <IconTile
                  name={c.icon}
                  color={on ? '#FFFFFF' : undefined}
                  bg={on ? brandColors.brandBlue : undefined}
                />
                <TranslatedText style={styles.tileText} numberOfLines={2}>
                  {c.label}
                </TranslatedText>
              </TouchableOpacity>
            );
          })}
        </View>
        {cover && <Note text={cover.note} style={styles.note} />}
      </Card>

      <Card style={styles.gap}>
        <SectionTitle title="Traveller" required />
        {policy.travellers.map(t => {
          const on = t.id === data.travellerId;
          return (
            <TouchableOpacity
              key={t.id}
              activeOpacity={0.85}
              onPress={() => update({ travellerId: t.id })}
              style={[row, styles.person, on && styles.personOn]}
            >
              <View style={[styles.avatar, on && styles.avatarOn]}>
                <TranslatedText style={[styles.avatarText, on && styles.avatarTextOn]}>
                  {initials(t.fullName)}
                </TranslatedText>
              </View>
              <View style={styles.flex}>
                <TranslatedText style={[styles.name, align]}>{t.fullName}</TranslatedText>
                <TranslatedText style={[styles.meta, align]}>{`${t.plan} · ${policy.policyNo}`}</TranslatedText>
              </View>
              <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
            </TouchableOpacity>
          );
        })}
        <View style={[row, styles.locked]}>
          <TranslatedText style={styles.lockedLabel}>Policy number</TranslatedText>
          <TranslatedText style={styles.lockedValue}>{policy.policyNo}</TranslatedText>
          <BrandIcon name="lock" size={widthPercentage(4)} color={brandColors.iconInactive} />
        </View>
      </Card>
    </>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { marginTop: heightPercentage(1.8) },
  grid: { flexWrap: 'wrap', gap: widthPercentage(2.5) },
  tile: {
    width: '31%',
    alignItems: 'center',
    gap: heightPercentage(0.8),
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    paddingVertical: heightPercentage(1.5),
    paddingHorizontal: widthPercentage(1),
    backgroundColor: '#FFFFFF',
  },
  tileOn: { borderColor: brandColors.brandBlue, backgroundColor: brandColors.surfaceTint },
  tileText: { color: brandColors.textPrimary, fontSize: widthPercentage(3.2), fontWeight: '700', textAlign: 'center' },
  note: { marginTop: heightPercentage(1.5) },
  person: {
    alignItems: 'center',
    gap: widthPercentage(3),
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    padding: widthPercentage(3),
    marginBottom: heightPercentage(1),
  },
  personOn: { borderColor: brandColors.brandBlue, backgroundColor: brandColors.surfaceTint },
  avatar: {
    width: widthPercentage(10),
    height: widthPercentage(10),
    borderRadius: widthPercentage(5),
    backgroundColor: '#E8F0F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarOn: { backgroundColor: brandColors.headerNavy },
  avatarText: { color: '#1F5C99', fontWeight: '700', fontSize: widthPercentage(3.3) },
  avatarTextOn: { color: '#FFFFFF' },
  name: { color: brandColors.textPrimary, fontSize: widthPercentage(3.7), fontWeight: '700' },
  meta: { color: brandColors.textSecondary, fontSize: widthPercentage(3), marginTop: 2 },
  radio: {
    width: widthPercentage(5),
    height: widthPercentage(5),
    borderRadius: widthPercentage(2.5),
    borderWidth: 2,
    borderColor: '#C9D3DD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: brandColors.brandBlue },
  radioDot: {
    width: widthPercentage(2.4),
    height: widthPercentage(2.4),
    borderRadius: widthPercentage(1.2),
    backgroundColor: brandColors.brandBlue,
  },
  locked: {
    alignItems: 'center',
    gap: widthPercentage(2),
    backgroundColor: '#F1F4F8',
    borderRadius: widthPercentage(3),
    paddingHorizontal: widthPercentage(3.5),
    paddingVertical: heightPercentage(1.2),
    marginTop: heightPercentage(0.5),
  },
  lockedLabel: { flex: 1, color: brandColors.textSecondary, fontSize: widthPercentage(3.2) },
  lockedValue: { color: brandColors.textPrimary, fontSize: widthPercentage(3.5), fontWeight: '700' },
});

export default CoverStep;
