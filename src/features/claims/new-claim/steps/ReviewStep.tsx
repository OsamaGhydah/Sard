import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { CLAIMS_TEST_DATA } from '@/testData';
import { Card, IconTile, InfoRow, useDir } from '@/features/claims/components/ClaimsUI';
import { money } from '@/features/claims/utils/claimHelpers';
import { CLAIM_STEP, coverOfData, NewClaimStepProps } from '../useNewClaim';

const Block = ({
  icon,
  title,
  onEdit,
  children,
}: {
  icon: BrandIconName;
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) => {
  const { row } = useDir();
  return (
    <Card style={styles.block}>
      <View style={[row, styles.head]}>
        <IconTile name={icon} size={widthPercentage(9)} />
        <TranslatedText style={styles.title}>{title}</TranslatedText>
        <TouchableOpacity onPress={onEdit} hitSlop={10}>
          <TranslatedText style={styles.edit}>Edit</TranslatedText>
        </TouchableOpacity>
      </View>
      {children}
    </Card>
  );
};

// Review before submitting: one card per step, each with "Edit".
const ReviewStep = ({ data, update, goTo }: NewClaimStepProps & { goTo: (s: number) => void }) => {
  const { row, align } = useDir();
  const { policy, countries } = CLAIMS_TEST_DATA;
  const cover = coverOfData(data);
  const traveller = policy.travellers.find(t => t.id === data.travellerId);
  const country = countries.find(c => c.code === data.countryCode);
  const docLabel = (id: string) => cover?.documents.find(d => d.id === id)?.label ?? id;

  return (
    <>
      <Block icon="shield" title="Coverage and traveller" onEdit={() => goTo(CLAIM_STEP.cover)}>
        <InfoRow label="Coverage" value={cover?.label} />
        <InfoRow label="Traveller" value={traveller?.fullName} />
        <InfoRow label="Policy number" value={policy.policyNo} />
      </Block>
      <Block icon="calendar" title="Date and country" onEdit={() => goTo(CLAIM_STEP.date)}>
        <InfoRow label="Incident date" value={data.incidentDate} />
        <InfoRow label="Country" value={country?.name} />
      </Block>
      <Block icon="credit_card" title="Amount and details" onEdit={() => goTo(CLAIM_STEP.amount)}>
        <InfoRow label="Total amount" value={money(Number(data.amount) || 0)} strong />
        <InfoRow label="Reference number" value={data.reference} />
        <InfoRow label="Notes" value={data.notes} />
      </Block>
      <Block icon="file_text" title="Attachments" onEdit={() => goTo(CLAIM_STEP.docs)}>
        {data.attachments.map(a => (
          <InfoRow key={a.id} label={docLabel(a.docTypeId)} value={a.name} />
        ))}
      </Block>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => update({ confirmed: !data.confirmed })}
        style={[row, styles.confirm]}
      >
        <View style={[styles.box, data.confirmed && styles.boxOn]}>
          {data.confirmed && <BrandIcon name="check" size={widthPercentage(3.5)} color="#FFFFFF" />}
        </View>
        <TranslatedText style={[styles.confirmText, align]}>
          I confirm that the information and documents provided are correct and complete.
        </TranslatedText>
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  block: { marginBottom: heightPercentage(1.5) },
  head: { alignItems: 'center', gap: widthPercentage(2.5), marginBottom: heightPercentage(1) },
  title: { flex: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.9), fontWeight: '700' },
  edit: { color: brandColors.brandBlue, fontSize: widthPercentage(3.3), fontWeight: '700' },
  confirm: { alignItems: 'flex-start', gap: widthPercentage(3), marginTop: heightPercentage(0.5) },
  box: {
    width: widthPercentage(5.5),
    height: widthPercentage(5.5),
    borderRadius: widthPercentage(1.5),
    borderWidth: 1.5,
    borderColor: brandColors.iconInactive,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: brandColors.brandBlue, borderColor: brandColors.brandBlue },
  confirmText: { flex: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.3), lineHeight: widthPercentage(5) },
});

export default ReviewStep;
