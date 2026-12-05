import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import LaceTile from '@/assets/SVGs/LaceTile';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export type PropsType = {
  title: string;
  // Step titles, in order. Their count is the "of N" in the counter.
  steps: string[];
  // 1-based. Above steps.length (e.g. a success page) shows every bar full
  // and hides the counter line.
  currentStep: number;
  icon?: BrandIconName;
  // Makes the icon a button (e.g. search).
  onIconPress?: () => void;
  onBack?: () => void;
  // Shown instead of the counter outside the steps (0 = before step 1,
  // e.g. "resume a quote"; steps.length + 1 = success).
  subtitle?: string;
};

const TILE = widthPercentage(28);
const BUTTON = widthPercentage(11.5);

// Navy header for product journeys: back button, title, "Step x of n · name"
// and one progress bar per step. Pass it to CustomLayout through `Header`;
// it updates by itself when `currentStep` changes.
const JourneyHeader = ({ title, steps, currentStep, icon, onBack, subtitle, onIconPress }: PropsType) => {
  const isRTL = useRTLDirection();
  const total = steps.length;
  const inSteps = currentStep >= 1 && currentStep <= total;
  const row = { flexDirection: isRTL ? 'row-reverse' : 'row' } as const;

  return (
    <View style={styles.container}>
      {/* Lace pattern over the navy, clipped by the container. */}
      <View style={[StyleSheet.absoluteFill, styles.pattern]} pointerEvents="none">
        {Array.from({ length: 12 }).map((_, i) => (
          <LaceTile key={i} size={TILE} color="#FFFFFF" style={styles.tile} />
        ))}
      </View>

      <View style={[styles.topRow, row]}>
        <TouchableOpacity
          onPress={onBack}
          disabled={!onBack}
          style={[styles.button, !onBack && styles.hidden]}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <BrandIcon name="chevron_left" size={BUTTON * 0.5} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.titles}>
          <TranslatedText style={styles.title} numberOfLines={1}>
            {title}
          </TranslatedText>
          {inSteps && (
            <View style={[styles.counterRow, row]}>
              <TranslatedText style={styles.counter}>Step</TranslatedText>
              <TranslatedText style={styles.counter}>
                {` ${currentStep} `}
              </TranslatedText>
              <TranslatedText style={styles.counter}>of</TranslatedText>
              <TranslatedText style={styles.counter}>
                {` ${total} · `}
              </TranslatedText>
              <TranslatedText style={styles.counter} numberOfLines={1}>
                {steps[currentStep - 1]}
              </TranslatedText>
            </View>
          )}
          {!inSteps && !!subtitle && (
            <TranslatedText style={[styles.counter, styles.counterRow]} numberOfLines={1}>
              {subtitle}
            </TranslatedText>
          )}
        </View>

        <TouchableOpacity
          disabled={!onIconPress}
          onPress={onIconPress}
          style={[styles.button, !icon && styles.hidden]}
        >
          {icon && <BrandIcon name={icon} size={BUTTON * 0.55} color="#FFFFFF" />}
        </TouchableOpacity>
      </View>

      {currentStep >= 1 && (
      <View style={[styles.progress, row]}>
        {steps.map((s, i) => (
          <View
            key={s}
            style={[styles.bar, i < currentStep ? styles.barDone : styles.barTodo]}
          />
        ))}
      </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: brandColors.headerNavy,
    overflow: 'hidden',
    paddingHorizontal: widthPercentage(4),
    paddingTop: heightPercentage(1.5),
    paddingBottom: heightPercentage(1.8),
  },
  pattern: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    opacity: 0.12,
  },
  tile: { margin: 0 },
  topRow: { alignItems: 'center' },
  button: {
    width: BUTTON,
    height: BUTTON,
    borderRadius: widthPercentage(3),
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: { opacity: 0 },
  titles: { flex: 1, alignItems: 'center', marginHorizontal: widthPercentage(2) },
  title: {
    color: '#FFFFFF',
    fontSize: widthPercentage(5),
    fontWeight: '700',
    textAlign: 'center',
  },
  counterRow: { marginTop: heightPercentage(0.4), alignItems: 'center' },
  counter: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: widthPercentage(3.3),
    textAlign: 'center',
  },
  progress: { marginTop: heightPercentage(2), gap: widthPercentage(2) },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  barDone: { backgroundColor: '#FFFFFF' },
  barTodo: { backgroundColor: 'rgba(255,255,255,0.25)' },
});

export default JourneyHeader;
