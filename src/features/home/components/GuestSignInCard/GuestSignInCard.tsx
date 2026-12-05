import React, { useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { smallTextSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { HOME_RADIUS, rowDir, textAlign } from '../homeStyles';

type Props = { onRegister: () => void };

// Guest: create an account with the national ID. Light tinted card.
const GuestSignInCard = ({ onRegister }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <View style={[styles.card, rowDir(isRTL)]}>
      <BrandIcon name="user_plus" size={22} color={Colors.secondary} />
      <View style={styles.texts}>
        <TranslatedText style={[styles.title, textAlign(isRTL)]}>
          Create your account with your national ID
        </TranslatedText>
        <TranslatedText style={[styles.subtitle, textAlign(isRTL)]} numberOfLines={2}>
          Track your contracts, installments and claims.
        </TranslatedText>
      </View>
      <TouchableOpacity style={styles.button} onPress={onRegister}>
        <TranslatedText style={styles.buttonText}>Register</TranslatedText>
      </TouchableOpacity>
    </View>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    card: {
      alignItems: 'center',
      gap: widthPercentage(3),
      paddingVertical: heightPercentage(1.4),
      paddingHorizontal: widthPercentage(3.5),
      borderRadius: HOME_RADIUS,
      borderWidth: 1,
      borderColor: '#D6E6F5',
      backgroundColor: theme.surfaceTint,
    },
    texts: { flex: 1 },
    title: { fontSize: smallTextSize * 0.95, fontWeight: '600', color: theme.primary },
    subtitle: {
      marginTop: 2,
      fontSize: smallTextSize * 0.8,
      lineHeight: smallTextSize * 1.25,
      color: theme.textMuted,
    },
    button: {
      paddingHorizontal: widthPercentage(3.5),
      paddingVertical: heightPercentage(0.7),
      borderRadius: HOME_RADIUS * 0.5,
      backgroundColor: theme.primary,
    },
    buttonText: { fontSize: smallTextSize * 0.85, color: theme.white },
  });

export default GuestSignInCard;
