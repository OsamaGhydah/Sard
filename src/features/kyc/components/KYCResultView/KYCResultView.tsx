import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { PrimaryButton } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { headerSize, outsideMargin, textSize } from '@/shared/theme/globalStyles';

export type KYCResultVariant = 'rejected' | 'pending' | 'error';

interface Props {
  variant: KYCResultVariant;
  message?: string;
  onPrimary: () => void;
  onRetry?: () => void;
}

const ICON_SIZE = widthPercentage(24);

const CONTENT: Record<KYCResultVariant, { title: string; message: string; tint: string; bg: string }> = {
  rejected: {
    title: 'Unable to continue',
    message:
      'Your application could not be approved at this stage, so the KYC form cannot be completed. Please contact our customer support team for more details.',
    tint: '#D64545',
    bg: '#FDECEC',
  },
  pending: {
    title: 'Your application is under review',
    message:
      "We haven't received a final decision on your application yet. This usually takes a short while — please check again later. If it takes longer than expected, contact our customer support team.",
    tint: '#1EA0DA',
    bg: '#E8F6FC',
  },
  error: {
    title: 'Something went wrong',
    message:
      "We couldn't load your application details. Please check your connection and try again.",
    tint: '#E39B12',
    bg: '#FDF4E3',
  },
};

export default function KYCResultView({ variant, message, onPrimary, onRetry }: Props) {
  const content = CONTENT[variant];
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(appear, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.back(1.6)),
      useNativeDriver: true,
    }).start();
  }, [appear]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.iconCircle,
          { backgroundColor: content.bg, borderColor: content.tint },
          {
            opacity: appear,
            transform: [{ scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
          },
        ]}
      >
        <Svg width={ICON_SIZE * 0.42} height={ICON_SIZE * 0.42} viewBox="0 0 24 24">
          {variant === 'rejected' ? (
            <Path d="M6 6l12 12M18 6L6 18" stroke={content.tint} strokeWidth={2.6} strokeLinecap="round" />
          ) : variant === 'pending' ? (
            <>
              <Circle cx={12} cy={12} r={8.5} stroke={content.tint} strokeWidth={2.2} fill="none" />
              <Path d="M12 7.5V12l3 2" stroke={content.tint} strokeWidth={2.2} strokeLinecap="round" fill="none" />
            </>
          ) : (
            <Path d="M12 5v9M12 18.5v.5" stroke={content.tint} strokeWidth={2.8} strokeLinecap="round" />
          )}
        </Svg>
      </Animated.View>

      <Animated.View style={{ opacity: appear, alignItems: 'center' }}>
        <TranslatedText style={styles.title}>{content.title}</TranslatedText>
        <TranslatedText style={styles.message}>{message || content.message}</TranslatedText>
      </Animated.View>

      <View style={styles.actions}>
        {variant !== 'rejected' && onRetry && (
          <PrimaryButton
            name={variant === 'pending' ? 'Check again' : 'Try again'}
            onPress={onRetry}
            style={styles.primaryBtn}
          />
        )}
        <PrimaryButton
          name="Back to Home"
          onPress={onPrimary}
          textStyle={variant !== 'rejected' ? { color: Colors.black } : undefined}
          style={variant !== 'rejected' ? styles.secondaryBtn : styles.primaryBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: heightPercentage(8),
  },
  iconCircle: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: ICON_SIZE / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: heightPercentage(4),
  },
  title: {
    fontSize: headerSize * 1.15,
    color: Colors.secondary,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    fontSize: textSize,
    color: Colors.black,
    textAlign: 'center',
    lineHeight: textSize * 1.5,
    marginTop: outsideMargin * 0.75,
    marginHorizontal: widthPercentage(4),
  },
  actions: {
    width: '100%',
    marginTop: heightPercentage(6),
    gap: heightPercentage(1),
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: Colors.primary,
  },
  secondaryBtn: {
    width: '100%',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.gray,
  },
});
