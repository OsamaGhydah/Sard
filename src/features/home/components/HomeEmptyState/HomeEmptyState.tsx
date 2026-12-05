import React, { useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import { smallTextSize, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { HOME_RADIUS } from '../homeStyles';

type Props = {
  icon?: BrandIconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

// Dashed placeholder card, e.g. "No contracts yet".
const HomeEmptyState = ({ icon = 'shield', title, message, actionLabel, onAction }: Props) => {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <View style={styles.card}>
      <View style={styles.iconTile}>
        <BrandIcon name={icon} size={22} color={Colors.secondary} />
      </View>
      <TranslatedText style={styles.title}>{title}</TranslatedText>
      <TranslatedText style={styles.message}>{message}</TranslatedText>
      {!!actionLabel && onAction && (
        <TouchableOpacity style={styles.button} onPress={onAction}>
          <TranslatedText style={styles.buttonText}>{actionLabel}</TranslatedText>
        </TouchableOpacity>
      )}
    </View>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    card: {
      alignItems: 'center',
      paddingVertical: heightPercentage(2.5),
      paddingHorizontal: widthPercentage(6),
      borderRadius: HOME_RADIUS,
      borderWidth: 1.2,
      borderStyle: 'dashed',
      borderColor: '#C9D6E3',
      backgroundColor: theme.white,
    },
    iconTile: {
      width: widthPercentage(11),
      height: widthPercentage(11),
      borderRadius: 100,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceTint,
      marginBottom: heightPercentage(1.2),
    },
    title: {
      textAlign: 'center',
      fontSize: textSize * 0.9,
      fontWeight: '600',
      color: theme.primary,
    },
    message: {
      textAlign: 'center',
      marginTop: heightPercentage(0.5),
      fontSize: smallTextSize * 0.85,
      lineHeight: smallTextSize * 1.3,
      color: theme.textMuted,
    },
    button: {
      marginTop: heightPercentage(1.5),
      paddingHorizontal: widthPercentage(5),
      paddingVertical: heightPercentage(0.9),
      borderRadius: HOME_RADIUS * 0.6,
      backgroundColor: theme.secondary,
    },
    buttonText: { fontSize: smallTextSize * 0.9, color: theme.white },
  });

export default HomeEmptyState;
