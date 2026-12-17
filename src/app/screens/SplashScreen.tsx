import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StatusBar, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import BookMark, { MARK_COLORS } from '@/shared/sard-ui/BookMark';
import { darkColors, lightColors, spacing, type } from '@/shared/sard-ui/theme';

// Same size and centre as the native splash logo (android splash_background.xml,
// iOS LaunchScreen.storyboard), so the hand-off from native to JS is invisible.
const MARK = 160;
const BG = MARK_COLORS.background; // must match android colors.xml splash_background
const ACCENT = darkColors.secondary;
const LETTERS = ['S', 'A', 'R', 'D'];
const RIPPLES = 2;
const RIPPLE_MS = 3200;
const FLIP_MS = 1500;

const ease = Easing.out(Easing.cubic);
const timing = (v: Animated.Value, toValue: number, duration: number, delay = 0, easing = ease) =>
  Animated.timing(v, { toValue, duration, delay, easing, useNativeDriver: true });

type Props = {
  /** Set when the app is ready; the splash then plays its exit and calls onFinish. */
  done?: boolean;
  onFinish?: () => void;
};

const SplashScreen = ({ done = false, onFinish }: Props) => {
  const { width, height } = useWindowDimensions();
  const v = useRef({
    glow: new Animated.Value(0),
    pulse: new Animated.Value(0),
    ribbon: new Animated.Value(0),
    flip: new Animated.Value(0),
    ripples: Array.from({ length: RIPPLES }, () => new Animated.Value(0)),
    letters: LETTERS.map(() => new Animated.Value(0)),
    rule: new Animated.Value(0),
    tagline: new Animated.Value(0),
    footer: new Animated.Value(0),
    bar: new Animated.Value(0),
    exit: new Animated.Value(0),
  }).current;
  const loops = useRef<Animated.CompositeAnimation[]>([]);

  // Intro.
  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then(reduce => {
      if (cancelled) {
        return;
      }
      if (reduce) {
        // Calm version: everything simply fades in, nothing loops.
        Animated.parallel([
          timing(v.glow, 1, 400),
          ...v.letters.map(l => timing(l, 1, 400)),
          timing(v.rule, 1, 400),
          timing(v.tagline, 1, 400),
          timing(v.footer, 1, 400),
        ]).start();
        return;
      }

      // Background glow fades in, then breathes.
      timing(v.glow, 1, 900, 0, Easing.inOut(Easing.quad)).start();
      const pulse = Animated.loop(
        Animated.sequence([
          timing(v.pulse, 1, 1800, 600, Easing.inOut(Easing.sin)),
          timing(v.pulse, 0, 1800, 0, Easing.inOut(Easing.sin)),
        ]),
      );

      // Ribbon gives a small tug, like a bookmark being pulled.
      Animated.sequence([
        timing(v.ribbon, 1, 220, 250, Easing.out(Easing.quad)),
        Animated.spring(v.ribbon, { toValue: 0, friction: 4, tension: 120, useNativeDriver: true }),
      ]).start();

      // A page turns from right to left, over and over while the app loads.
      const flip = Animated.loop(
        Animated.sequence([
          Animated.timing(v.flip, { toValue: 1, duration: FLIP_MS, delay: 500, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
          Animated.timing(v.flip, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      );

      // Soft rings spread from the book.
      const ripples = v.ripples.map((r, i) =>
        Animated.sequence([
          Animated.delay(700 + (i * RIPPLE_MS) / RIPPLES),
          Animated.loop(Animated.timing(r, { toValue: 1, duration: RIPPLE_MS, easing: Easing.out(Easing.quad), useNativeDriver: true })),
        ]),
      );

      // Wordmark: letters rise one by one, then the rule draws, then the tagline.
      Animated.stagger(
        90,
        v.letters.map(l => timing(l, 1, 520, 550)),
      ).start();
      timing(v.rule, 1, 450, 1050).start();
      timing(v.tagline, 1, 600, 1250).start();
      timing(v.footer, 1, 500, 1400).start();
      const bar = Animated.sequence([
        Animated.delay(1400),
        Animated.loop(Animated.timing(v.bar, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.cubic), useNativeDriver: true })),
      ]);

      loops.current = [pulse, flip, bar, ...ripples];
      loops.current.forEach(a => a.start());
    });
    return () => {
      cancelled = true;
      loops.current.forEach(a => a.stop());
    };
  }, [v]);

  // Exit: the book grows a little while everything fades, then hand over.
  useEffect(() => {
    if (!done) {
      return;
    }
    timing(v.exit, 1, 380, 0, Easing.in(Easing.quad)).start(() => {
      loops.current.forEach(a => a.stop());
      onFinish?.();
    });
  }, [done, onFinish, v]);

  const rise = (a: Animated.Value, dy = 14) => ({
    opacity: a,
    transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [dy, 0] }) }],
  });

  const glowSize = Math.max(width, height) * 0.9;

  return (
    <Animated.View
      style={[styles.root, { opacity: v.exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}
      accessibilityLabel="SARD is loading"
      accessible
    >
      <StatusBar barStyle="light-content" />

      {/* Warm glow behind the book */}
      <View style={styles.center} pointerEvents="none">
        <Animated.View
          style={{
            opacity: Animated.multiply(v.glow, v.pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.9] })),
            transform: [{ scale: v.pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.06] }) }],
          }}
        >
          <Svg width={glowSize} height={glowSize}>
            <Defs>
              <RadialGradient id="g" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={ACCENT} stopOpacity={0.22} />
                <Stop offset="0.45" stopColor={lightColors.primary} stopOpacity={0.12} />
                <Stop offset="1" stopColor={BG} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={glowSize / 2} cy={glowSize / 2} r={glowSize / 2} fill="url(#g)" />
          </Svg>
        </Animated.View>
      </View>

      {/* Book, pinned to the exact screen centre */}
      <View style={styles.center} pointerEvents="none">
        <Animated.View
          style={{
            width: MARK,
            height: MARK,
            transform: [{ scale: v.exit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) }],
          }}
        >
          {v.ripples.map((r, i) => (
            <Animated.View
              key={i}
              style={[
                styles.ripple,
                {
                  opacity: r.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.5, 0] }),
                  transform: [{ scale: r.interpolate({ inputRange: [0, 1], outputRange: [0.6, 2.3] }) }],
                },
              ]}
            />
          ))}

          <View style={StyleSheet.absoluteFill}>
            <BookMark size={MARK} part="leftPage" />
          </View>
          <View style={StyleSheet.absoluteFill}>
            <BookMark size={MARK} part="rightPage" />
          </View>

          {/* The turning page: a copy of the right page mirrored around the spine (the box centre). */}
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: v.flip.interpolate({ inputRange: [0, 0.05, 0.9, 1], outputRange: [0, 1, 1, 0] }),
                transform: [
                  { perspective: 600 },
                  { rotateY: v.flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-180deg'] }) },
                ],
              },
            ]}
          >
            <BookMark size={MARK} part="rightPage" pageColor="#EFE8DC" />
          </Animated.View>

          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { transform: [{ translateY: v.ribbon.interpolate({ inputRange: [0, 1], outputRange: [0, 7] }) }] },
            ]}
          >
            <BookMark size={MARK} part="ribbon" />
          </Animated.View>
        </Animated.View>
      </View>

      {/* Wordmark under the book */}
      <View style={[styles.text, { top: height / 2 + MARK / 2 + spacing.md }]} pointerEvents="none">
        <View style={styles.word}>
          {LETTERS.map((l, i) => (
            <Animated.Text key={l} style={[type.displayMobile, styles.letter, rise(v.letters[i], 18)]}>
              {l}
            </Animated.Text>
          ))}
        </View>
        <Animated.View style={[styles.rule, { opacity: v.rule, transform: [{ scaleX: v.rule }] }]} />
        <Animated.Text style={[type.headlineSm, styles.tagline, rise(v.tagline, 8)]}>
          Every Book Has a Story.
        </Animated.Text>
      </View>

      {/* Footer: indeterminate progress line */}
      <Animated.View style={[styles.footer, rise(v.footer, 10)]} pointerEvents="none">
        <View style={styles.track}>
          <Animated.View
            style={[styles.thumb, { transform: [{ translateX: v.bar.interpolate({ inputRange: [0, 1], outputRange: [-48, 96] }) }] }]}
          />
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, backgroundColor: BG, overflow: 'hidden' },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  ripple: {
    ...StyleSheet.absoluteFill,
    borderRadius: MARK / 2,
    borderWidth: 1.5,
    borderColor: ACCENT,
  },
  text: { position: 'absolute', left: spacing.xl, right: spacing.xl, alignItems: 'center', gap: spacing.sm },
  word: { flexDirection: 'row' },
  letter: { color: lightColors.surface, marginHorizontal: 4 },
  rule: { width: 32, height: 2, borderRadius: 1, backgroundColor: ACCENT },
  tagline: { color: lightColors.onPrimaryContainer, marginTop: spacing.xs },
  footer: { position: 'absolute', bottom: 48, left: 0, right: 0, alignItems: 'center' },
  track: { width: 96, height: 3, borderRadius: 2, backgroundColor: 'rgba(253,249,243,0.12)', overflow: 'hidden' },
  thumb: { width: 48, height: 3, borderRadius: 2, backgroundColor: ACCENT },
});

export default SplashScreen;
