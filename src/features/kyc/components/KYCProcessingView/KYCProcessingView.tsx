import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { headerSize, outsideMargin, textSize } from '@/shared/theme/globalStyles';

const PROCESSING_STEPS = [
  'Retrieving your application',
  'Checking your eligibility',
];

interface Props {
  // Index of the step currently in progress; steps before it render as done.
  phase: number;
}

const ICON_SIZE = widthPercentage(22);

function PulseRing({ delay }: { delay: number }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(progress, {
          toValue: 1,
          duration: 2000,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [delay, progress]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ring,
        {
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0.45, 0],
          }),
          transform: [
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 2.1],
              }),
            },
          ],
        },
      ]}
    />
  );
}

function StepRow({ label, state }: { label: string; state: 'done' | 'active' | 'pending' }) {
  const blink = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (state !== 'active') {
      blink.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 0.3, duration: 600, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [state, blink]);

  return (
    <View style={styles.stepRow}>
      <Animated.View
        style={[
          styles.stepDot,
          state === 'done' && styles.stepDotDone,
          state === 'active' && styles.stepDotActive,
          { opacity: blink },
        ]}
      >
        {state === 'done' && (
          <Svg width={12} height={12} viewBox="0 0 24 24">
            <Path
              d="M5 12.5l4.5 4.5L19 7.5"
              stroke={Colors.white}
              strokeWidth={3}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        )}
      </Animated.View>
      <TranslatedText
        style={[
          styles.stepLabel,
          state === 'pending' && { opacity: 0.45 },
          state === 'active' && { color: Colors.secondary, fontWeight: '600' },
        ]}
      >
        {label}
      </TranslatedText>
    </View>
  );
}

export default function KYCProcessingView({ phase }: Props) {
  const scan = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scan, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(scan, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [scan]);

  return (
    <View style={styles.container}>
      <View style={styles.iconWrapper}>
        <PulseRing delay={0} />
        <PulseRing delay={1000} />
        <View style={styles.iconCircle}>
          <Svg width={ICON_SIZE * 0.5} height={ICON_SIZE * 0.5} viewBox="0 0 24 24">
            <Rect x={4} y={2.5} width={16} height={19} rx={2.5} stroke={Colors.primary} strokeWidth={1.6} fill="none" />
            <Path d="M8 8h8M8 12h8M8 16h5" stroke={Colors.primary} strokeWidth={1.6} strokeLinecap="round" />
          </Svg>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.scanLine,
              {
                transform: [
                  {
                    translateY: scan.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-ICON_SIZE * 0.22, ICON_SIZE * 0.22],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
      </View>

      <TranslatedText style={styles.title}>Processing your data</TranslatedText>
      <TranslatedText style={styles.subtitle}>
        Please wait a moment while we prepare your KYC form.
      </TranslatedText>

      <View style={styles.stepsCard}>
        {PROCESSING_STEPS.map((label, index) => (
          <StepRow
            key={label}
            label={label}
            state={index < phase ? 'done' : index === phase ? 'active' : 'pending'}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: heightPercentage(6),
  },
  iconWrapper: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: heightPercentage(5),
  },
  ring: {
    position: 'absolute',
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: ICON_SIZE / 2,
    backgroundColor: Colors.primary,
  },
  iconCircle: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: ICON_SIZE / 2,
    backgroundColor: '#E8F6FC',
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  scanLine: {
    position: 'absolute',
    width: ICON_SIZE * 0.55,
    height: 2,
    borderRadius: 1,
    backgroundColor: Colors.primary,
    opacity: 0.8,
  },
  title: {
    fontSize: headerSize * 1.15,
    color: Colors.secondary,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: textSize,
    color: Colors.black,
    textAlign: 'center',
    marginTop: outsideMargin * 0.5,
    marginHorizontal: widthPercentage(6),
  },
  stepsCard: {
    width: '100%',
    marginTop: heightPercentage(4),
    padding: widthPercentage(5),
    borderRadius: widthPercentage(4),
    backgroundColor: '#F5FAFD',
    borderWidth: 1,
    borderColor: '#DCEFF8',
    gap: heightPercentage(2),
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.gray,
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: widthPercentage(3),
  },
  stepDotActive: {
    borderColor: Colors.primary,
    backgroundColor: '#E8F6FC',
  },
  stepDotDone: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  stepLabel: {
    fontSize: textSize,
    color: Colors.black,
  },
});
