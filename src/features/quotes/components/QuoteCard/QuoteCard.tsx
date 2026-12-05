import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomText } from '@/shared/ui';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

type Props = {
  title: string;
  subtitle: string;
  amount: string;
  onPress: () => void;
};

// Retrieved quote (new style): quote number + premium, expiry date, and a
// full-width "Retrieve quotation" action at the bottom of the card.
function QuoteCard({ title, subtitle, amount, onPress }: Props) {
  const isRTL = useRTLDirection();
  const row = isRTL ? styles.rowRtl : styles.rowLtr;
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;

  return (
    <View style={styles.card}>
      <View style={[row, styles.top]}>
        <View style={styles.iconBox}>
          <BrandIcon name="file_text" size={widthPercentage(5.2)} color={brandColors.brandBlue} />
        </View>
        <View style={styles.flex}>
          <TranslatedText style={[styles.caption, align]}>Quote number</TranslatedText>
          <CustomText selectable numberOfLines={1} style={[styles.title, align]}>
            {title}
          </CustomText>
        </View>
        <CustomText style={styles.amount} numberOfLines={1}>
          {amount}
        </CustomText>
      </View>

      <View style={[row, styles.meta]}>
        <BrandIcon name="calendar" size={widthPercentage(3.8)} color={brandColors.iconInactive} />
        <TranslatedText style={styles.metaText}>Expires on</TranslatedText>
        <CustomText style={styles.metaText}>{subtitle}</CustomText>
      </View>

      <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={[row, styles.action]}>
        <TranslatedText style={styles.actionText}>Retrieve quotation</TranslatedText>
        <BrandIcon
          name={isRTL ? 'chevron_left' : 'chevron_right'}
          size={widthPercentage(4.2)}
          color={brandColors.brandBlue}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  rowRtl: { flexDirection: 'row-reverse' },
  rowLtr: { flexDirection: 'row' },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3E8EE',
    borderRadius: widthPercentage(4),
    padding: widthPercentage(4),
  },
  top: { alignItems: 'center', gap: widthPercentage(3) },
  iconBox: {
    width: widthPercentage(11),
    height: widthPercentage(11),
    borderRadius: widthPercentage(3),
    backgroundColor: brandColors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: { color: brandColors.textSecondary, fontSize: widthPercentage(3) },
  title: { color: brandColors.textPrimary, fontSize: widthPercentage(3.9), fontWeight: '700', marginTop: 2 },
  amount: { color: brandColors.navy, fontSize: widthPercentage(4.4), fontWeight: '700' },
  meta: { alignItems: 'center', gap: widthPercentage(1.5), marginTop: heightPercentage(1.4) },
  metaText: { color: brandColors.textSecondary, fontSize: widthPercentage(3.2) },
  action: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: widthPercentage(1.5),
    marginTop: heightPercentage(1.6),
    paddingTop: heightPercentage(1.4),
    borderTopWidth: 1,
    borderTopColor: '#EEF1F5',
  },
  actionText: { color: brandColors.brandBlue, fontSize: widthPercentage(3.6), fontWeight: '700' },
});

export default React.memo(QuoteCard);
