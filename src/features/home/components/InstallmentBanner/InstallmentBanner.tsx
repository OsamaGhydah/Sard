import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { smallTextSize, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { HomeInstallment } from '@/features/home/hooks/useHomeData';
import { HOME_RADIUS, HOME_TILE, rowDir, textAlign } from '../homeStyles';

type Props = {
  installment: HomeInstallment;
  onPay: () => void;
};

// Amber reminder for the next installment due.
const InstallmentBanner = ({ installment, onPay }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <View style={[styles.banner, rowDir(isRTL)]}>
      <View style={styles.iconTile}>
        <BrandIcon name="alert_circle" size={22} color={brandColors.warning} />
      </View>
      <View style={styles.texts}>
        <Text style={[styles.title, textAlign(isRTL)]}>
          <TranslatedText style={styles.title}>Installment due in</TranslatedText>
          {` ${installment.daysLeft} `}
          <TranslatedText style={styles.title}>days</TranslatedText>
        </Text>
        <Text style={[styles.subtitle, textAlign(isRTL)]}>
          <TranslatedText style={styles.subtitle}>
            {installment.contractLabel}
          </TranslatedText>
          {` · ${installment.amount} `}
          <TranslatedText style={styles.subtitle}>{installment.currency}</TranslatedText>
        </Text>
      </View>
      <TouchableOpacity style={styles.payButton} onPress={onPay}>
        <TranslatedText style={styles.payText}>Pay</TranslatedText>
      </TouchableOpacity>
    </View>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    banner: {
      alignItems: 'center',
      gap: widthPercentage(3),
      padding: widthPercentage(3.5),
      borderRadius: HOME_RADIUS,
      borderWidth: 1,
      borderColor: '#F3D9A8',
      backgroundColor: brandColors.warningBg,
    },
    iconTile: {
      width: HOME_TILE * 0.9,
      height: HOME_TILE * 0.9,
      borderRadius: 100,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#FDE5BC',
    },
    texts: { flex: 1 },
    title: { fontSize: textSize * 0.95, fontWeight: 'bold', color: theme.primary },
    subtitle: {
      marginTop: 2,
      fontSize: smallTextSize * 0.9,
      color: brandColors.warning,
    },
    payButton: {
      paddingHorizontal: widthPercentage(4.5),
      paddingVertical: heightPercentage(0.9),
      borderRadius: HOME_RADIUS * 0.6,
      backgroundColor: theme.primary,
    },
    payText: { fontSize: smallTextSize, color: theme.white },
  });

export default InstallmentBanner;
