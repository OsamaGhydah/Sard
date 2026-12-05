import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  Easing,
  SharedValue,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import GeometricLace from '@/assets/SVGs/GeometricLace';
import { brandColors } from '@/shared/theme/brandTokens';

const LOGO = require('@/assets/images/chaabi-sigle-white.png');

// Midnight palette. BG_MID must match android/.../values/colors.xml
// (splash_background) and the iOS LaunchScreen so the hand-off is seamless.
const BG_TOP = '#06162A';
const BG_MID = '#0E2E4D';
const BG_BOTTOM = '#14497A';
const GLOW = brandColors.accentLight; // #5AA8E6

// Must match splash_background.xml / splash_icon.xml / LaunchScreen.storyboard.
const NATIVE_LOGO_SIZE = 160;

const RIPPLES = 3;
const RIPPLE_PERIOD = 3600;

type Props = {
  isActive?: boolean;
  subtitle?: string;
};

// Fade + slide up, driven by a 0→1 value.
const useRise = (v: SharedValue<number>) =>
  useAnimatedStyle(() => ({
    opacity: v.value,
    transform: [{ translateY: interpolate(v.value, [0, 1], [18, 0]) }],
  }));

const Ripple = ({ progress, size }: { progress: SharedValue<number>; size: number }) => {
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.15, 1], [0, 0.45, 0]),
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.55, 2.3]) }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.ripple, { width: size, height: size, borderRadius: size / 2 }, style]}
    />
  );
};

const SplashScreen: React.FC<Props> = ({ isActive = true, subtitle }) => {
  const { width, height } = useWindowDimensions();
  // Same size + exact screen centre as the native splash logo, so the hand-off
  // from the native screen to this one is invisible.
  const logoSize = NATIVE_LOGO_SIZE;
  const laceSize = Math.max(width, height) * 1.25;

  // Solid cover (native splash colour) that fades out to reveal the gradient.
  const cover = useSharedValue(1);

  // Background
  const laceSpin = useSharedValue(0);
  const laceIn = useSharedValue(0);

  // Logo
  const logoIn = useSharedValue(0);
  const glow = useSharedValue(0);

  // Ripples (one shared value each, staggered)
  const r0 = useSharedValue(0);
  const r1 = useSharedValue(0);
  const r2 = useSharedValue(0);
  const ripples = [r0, r1, r2];

  // Text + footer
  const titleIn = useSharedValue(0);
  const subIn = useSharedValue(0);
  const footerIn = useSharedValue(0);
  const bar = useSharedValue(0);

  useEffect(() => {
    if (!isActive) return;
    const ease = Easing.out(Easing.cubic);

    cover.value = withTiming(0, { duration: 900, easing: Easing.inOut(Easing.quad) });
    laceIn.value = withTiming(1, { duration: 1400, easing: ease });
    laceSpin.value = withRepeat(withTiming(1, { duration: 60000, easing: Easing.linear }), -1, false);

    // Logo is already on screen (native splash); give it a "heartbeat" pop.
    logoIn.value = withDelay(
      200,
      withSequence(
        withTiming(1, { duration: 260, easing: ease }),
        withSpring(0, { damping: 9, stiffness: 120 }),
      ),
    );
    glow.value = withDelay(
      600,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        false,
      ),
    );

    ripples.forEach((r, i) => {
      r.value = withDelay(
        700 + (i * RIPPLE_PERIOD) / RIPPLES,
        withRepeat(withTiming(1, { duration: RIPPLE_PERIOD, easing: Easing.out(Easing.quad) }), -1, false),
      );
    });

    titleIn.value = withDelay(650, withTiming(1, { duration: 700, easing: ease }));
    subIn.value = withDelay(850, withTiming(1, { duration: 700, easing: ease }));
    footerIn.value = withDelay(1100, withTiming(1, { duration: 600, easing: ease }));
    bar.value = withDelay(
      1100,
      withRepeat(withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.cubic) }), -1, false),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  const laceStyle = useAnimatedStyle(() => ({
    opacity: interpolate(laceIn.value, [0, 1], [0, 0.09]),
    transform: [
      { scale: interpolate(laceIn.value, [0, 1], [1.2, 1]) },
      { rotate: `${laceSpin.value * 360}deg` },
    ],
  }));

  const coverStyle = useAnimatedStyle(() => ({ opacity: cover.value }));

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + logoIn.value * 0.08 }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(glow.value, [0, 1], [0.18, 0.4]) * (1 - cover.value),
    transform: [{ scale: interpolate(glow.value, [0, 1], [0.95, 1.12]) }],
  }));

  const titleStyle = useRise(titleIn);
  const subStyle = useRise(subIn);
  const footerStyle = useRise(footerIn);

  const barStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(bar.value, [0, 1], [-60, 120]) }],
  }));

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[BG_TOP, BG_MID, BG_BOTTOM]}
        locations={[0, 0.5, 1]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Rotating lace rosette */}
      <View style={styles.centerFill} pointerEvents="none">
        <Animated.View style={laceStyle}>
          <GeometricLace size={laceSize} color="#FFFFFF" />
        </Animated.View>
      </View>

      <Animated.View pointerEvents="none" style={[styles.cover, coverStyle]} />

      {/* Logo pinned to the exact screen centre (matches native splash) */}
      <View style={styles.centerFill} pointerEvents="none">
        <View style={[styles.stage, { width: logoSize, height: logoSize }]}>
          {ripples.map((r, i) => (
            <Ripple key={i} progress={r} size={logoSize} />
          ))}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.glow,
              { width: logoSize * 1.25, height: logoSize * 1.25, borderRadius: logoSize },
              glowStyle,
            ]}
          />
          <Animated.View style={[StyleSheet.absoluteFill, logoStyle]}>
            <Image source={LOGO} style={styles.logo} resizeMode="contain" fadeDuration={0} />
          </Animated.View>
        </View>
      </View>

      {/* Text sits below the centred logo */}
      <View style={[styles.textBlock, { top: height / 2 + logoSize / 2 + 32 }]}>
        <Animated.Text style={[styles.brandAr, titleStyle]}>الشعبي للتأمين</Animated.Text>
        <Animated.View style={[styles.enRow, subStyle]}>
          <View style={styles.dash} />
          <Text style={styles.brandEn}>CHAABI ASSURANCES</Text>
          <View style={styles.dash} />
        </Animated.View>
        {subtitle ? <Animated.Text style={[styles.tagline, subStyle]}>{subtitle}</Animated.Text> : null}
      </View>

      {/* Footer: indeterminate progress line + copyright */}
      <Animated.View style={[styles.footer, footerStyle]}>
        <View style={styles.track}>
          <Animated.View style={[styles.thumb, barStyle]} />
        </View>
        <Text style={styles.footerText}>© Chaabi Assurances</Text>
      </Animated.View>
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG_MID, overflow: 'hidden' },
  centerFill: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: BG_MID,
  },
  textBlock: {
    position: 'absolute',
    left: 24,
    right: 24,
    alignItems: 'center',
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ripple: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: GLOW,
  },
  glow: {
    position: 'absolute',
    backgroundColor: GLOW,
    shadowColor: GLOW,
    shadowOpacity: 0.9,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 0 },
  },
  logo: { width: '100%', height: '100%' },
  brandAr: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
  },
  enRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  dash: {
    width: 22,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: GLOW,
    marginHorizontal: 10,
  },
  brandEn: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 4,
    opacity: 0.9,
  },
  tagline: {
    marginTop: 14,
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.8,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingBottom: 36,
  },
  track: {
    width: 120,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
    marginBottom: 14,
  },
  thumb: {
    width: 60,
    height: 3,
    borderRadius: 2,
    backgroundColor: GLOW,
  },
  footerText: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.6,
    letterSpacing: 0.5,
  },
});
