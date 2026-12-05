import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { smallTextSize, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { HomeSetupStep } from '@/features/home/hooks/useHomeData';
import { HOME_BORDER, HOME_RADIUS, rowDir, textAlign } from '../homeStyles';

type Props = {
  steps: HomeSetupStep[];
  onStepPress: (step: HomeSetupStep) => void;
  onStartQuote: () => void;
};

// New user (no contracts yet): "Prepare your account" progress + checklist.
const AccountSetupCard = ({ steps, onStepPress, onStartQuote }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const done = steps.filter(s => s.done).length;
  const progress = steps.length ? done / steps.length : 0;

  return (
    <View style={styles.card}>
      <View style={[styles.header, rowDir(isRTL)]}>
        <TranslatedText style={styles.title}>Prepare your account</TranslatedText>
        <Text style={styles.counter}>
          {`${done} `}
          <TranslatedText style={styles.counter}>of</TranslatedText>
          {` ${steps.length}`}
        </Text>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${progress * 100}%` },
            isRTL ? { right: 0 } : { left: 0 },
          ]}
        />
      </View>

      <View style={styles.list}>
        {steps.map(step => (
          <TouchableOpacity
            key={step.key}
            style={[styles.item, rowDir(isRTL)]}
            onPress={() => onStepPress(step)}
            disabled={step.done}
          >
            <BrandIcon
              name={step.done ? 'check_circle' : 'circle'}
              size={18}
              color={step.done ? Colors.success : Colors.textMuted}
            />
            <TranslatedText
              style={[styles.itemText, textAlign(isRTL), step.done && styles.itemDone]}
            >
              {step.label}
            </TranslatedText>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={onStartQuote} accessibilityRole="button">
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
    header: { alignItems: 'center', justifyContent: 'space-between' },
    title: { fontSize: textSize * 0.95, fontWeight: '600', color: theme.primary },
    counter: { fontSize: smallTextSize * 0.8, color: theme.textMuted },
    track: {
      height: heightPercentage(0.5),
      marginTop: heightPercentage(1),
      borderRadius: 100,
      overflow: 'hidden',
      backgroundColor: '#E3E8EE',
    },
    fill: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      borderRadius: 100,
      backgroundColor: theme.success,
    },
    list: { marginTop: heightPercentage(1.2), gap: heightPercentage(1) },
    item: { alignItems: 'center', gap: widthPercentage(2.5) },
    itemText: { flex: 1, fontSize: smallTextSize * 0.9, color: theme.primary },
    itemDone: { color: theme.textMuted },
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

export default AccountSetupCard;
