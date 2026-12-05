import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { smallTextSize, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { HOME_BORDER, HOME_RADIUS, rowDir, textAlign } from '../homeStyles';

type Props = { onStart: () => void };

const STEPS = ['Choose insurance', 'Your details', 'Review your quote'];

// Guest hero: get a quote without an account, in 3 steps.
const GuestQuoteCard = ({ onStart }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <View style={styles.card}>
      <TranslatedText style={[styles.title, textAlign(isRTL)]}>
        Get a quote
      </TranslatedText>
      <TranslatedText style={[styles.subtitle, textAlign(isRTL)]}>
        No account needed · in 3 steps
      </TranslatedText>

      <View style={[styles.steps, rowDir(isRTL)]}>
        {STEPS.map((label, i) => (
          <View key={label} style={[styles.step, rowDir(isRTL)]}>
            <View style={[styles.stepNumber, i === 0 && styles.stepNumberActive]}>
              <Text style={[styles.stepNumberText, i === 0 && styles.stepNumberTextActive]}>
                {i + 1}
              </Text>
            </View>
            <TranslatedText style={styles.stepLabel} numberOfLines={1}>
              {label}
            </TranslatedText>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={onStart} accessibilityRole="button">
        <TranslatedText style={styles.buttonText}>Start a quote request</TranslatedText>
      </TouchableOpacity>
    </View>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    card: {
      padding: widthPercentage(4),
      borderRadius: HOME_RADIUS,
      borderWidth: 1,
      borderColor: HOME_BORDER,
      backgroundColor: theme.white,
    },
    title: { fontSize: textSize * 0.95, fontWeight: '600', color: theme.primary },
    subtitle: { marginTop: 2, fontSize: smallTextSize * 0.85, color: theme.textMuted },
    steps: {
      justifyContent: 'space-between',
      marginTop: heightPercentage(1.5),
    },
    step: { alignItems: 'center', gap: widthPercentage(1.2), flexShrink: 1 },
    stepNumber: {
      width: widthPercentage(4.6),
      height: widthPercentage(4.6),
      borderRadius: 100,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceTint,
    },
    stepNumberActive: { backgroundColor: theme.primary },
    stepNumberText: { fontSize: smallTextSize * 0.75, color: theme.primary },
    stepNumberTextActive: { color: theme.white },
    stepLabel: { flexShrink: 1, fontSize: smallTextSize * 0.8, color: theme.textMuted },
    button: {
      marginTop: heightPercentage(1.5),
      height: heightPercentage(5),
      borderRadius: HOME_RADIUS * 0.6,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.primary,
    },
    buttonText: { fontSize: smallTextSize * 0.95, color: theme.white },
  });

export default GuestQuoteCard;
