import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export type PropsType = {
  servicName: string;
  servicIcon: BrandIconName;
  onPress: () => void;
};

// Three cards per row; each card takes an equal share of its row.
export const SERVICE_COLUMNS = 3;
export const SERVICE_GAP = widthPercentage(3);

// Service tile (new style): white card, icon in a tinted square, label
// under it (two lines max, same height for every card).
export default function FICServiceCard({ servicName, servicIcon, onPress }: PropsType) {

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.card}>
      <View style={styles.iconBox}>
        <BrandIcon name={servicIcon} size={widthPercentage(6)} color={brandColors.brandBlue} />
      </View>
      <TranslatedText style={styles.title} numberOfLines={2}>
        {servicName}
      </TranslatedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3E8EE',
    borderRadius: widthPercentage(4),
    paddingVertical: heightPercentage(2),
    paddingHorizontal: widthPercentage(2),
  },
  iconBox: {
    width: widthPercentage(12),
    height: widthPercentage(12),
    borderRadius: widthPercentage(3.5),
    backgroundColor: brandColors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: heightPercentage(1.2),
  },
  title: {
    color: brandColors.textPrimary,
    fontSize: widthPercentage(3.2),
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: widthPercentage(4.4),
    minHeight: widthPercentage(8.8),
  },
});
