import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { CustomText, PageHeader } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { ISOA } from '@/features/policies/types/ISOA';

type Props = RouteProp<{ SOATransaction: { tx?: ISOA } }, 'SOATransaction'>;

const fmtAmount = (n?: number | string | null) =>
  n == null || n === ''
    ? '-'
    : Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtDate = (iso?: string) => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

const Row = ({ label, value, last }: { label: string; value: string; last?: boolean }) => {
  const isRTL = useRTLDirection();
  return (
    <View style={[isRTL ? styles.rowRtl : styles.rowLtr, styles.row, last && styles.rowLast]}>
      <TranslatedText style={styles.rowLabel}>{label}</TranslatedText>
      <CustomText style={[styles.rowValue, { textAlign: isRTL ? 'left' : 'right' }]}>{value}</CustomText>
    </View>
  );
};

// One statement transaction (new style): number + date on top, amounts in a
// card, then the note.
export default function SOATransactionScreen() {
  const isRTL = useRTLDirection();
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  const tx = useRoute<Props>().params?.tx;

  return (
    <CustomLayout background="tinted" Header={<PageHeader title="Transaction details" />}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <TranslatedText style={[styles.heroCaption, align]}>Transaction number</TranslatedText>
          <CustomText selectable style={[styles.heroValue, align]}>
            {tx?.journaL_NO != null ? String(tx.journaL_NO) : '-'}
          </CustomText>
          <CustomText style={[styles.heroSub, align]}>{fmtDate(tx?.journaL_DATE)}</CustomText>
        </View>

        <View style={styles.card}>
          <Row label="Transaction type" value={tx?.transactioN_TYPE != null ? String(tx.transactioN_TYPE) : '-'} />
          <Row label="Debit" value={fmtAmount(tx?.dR_AMOUNT)} />
          <Row label="Credit" value={fmtAmount(tx?.cR_AMOUNT)} />
          <Row label="Balance" value={fmtAmount(tx?.closE_BALANCE)} last />
        </View>

        {!!tx?.notes && (
          <View style={styles.card}>
            <TranslatedText style={[styles.noteLabel, align]}>Note</TranslatedText>
            <CustomText style={[styles.noteText, align]}>{tx.notes}</CustomText>
          </View>
        )}
      </ScrollView>
    </CustomLayout>
  );
}

const styles = StyleSheet.create({
  rowRtl: { flexDirection: 'row-reverse' },
  rowLtr: { flexDirection: 'row' },
  content: { paddingHorizontal: mainpadding, paddingTop: heightPercentage(2), paddingBottom: heightPercentage(14), gap: heightPercentage(1.5) },
  hero: {
    backgroundColor: brandColors.navy,
    borderRadius: widthPercentage(4),
    padding: widthPercentage(4.5),
  },
  heroCaption: { color: '#B9C7D6', fontSize: widthPercentage(3.1) },
  heroValue: { color: '#FFFFFF', fontSize: widthPercentage(5.4), fontWeight: '700', marginTop: heightPercentage(0.4) },
  heroSub: { color: '#B9C7D6', fontSize: widthPercentage(3.2), marginTop: heightPercentage(0.6) },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3E8EE',
    borderRadius: widthPercentage(4),
    paddingHorizontal: widthPercentage(4),
    paddingVertical: heightPercentage(0.6),
  },
  row: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: widthPercentage(3),
    paddingVertical: heightPercentage(1.5),
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F5',
  },
  rowLast: { borderBottomWidth: 0 },
  rowLabel: { color: brandColors.textSecondary, fontSize: widthPercentage(3.4) },
  rowValue: { flex: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.6), fontWeight: '700' },
  noteLabel: { color: brandColors.textSecondary, fontSize: widthPercentage(3.4), marginTop: heightPercentage(1) },
  noteText: {
    color: brandColors.textPrimary,
    fontSize: widthPercentage(3.5),
    lineHeight: widthPercentage(5.2),
    marginTop: heightPercentage(0.6),
    marginBottom: heightPercentage(1.2),
  },
});
