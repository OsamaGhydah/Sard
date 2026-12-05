import React from 'react';
import { StyleSheet, View } from 'react-native';
import GeometricLace from '@/assets/SVGs/GeometricLace';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { widthPercentage } from '@/shared/utils/dimensions';

// 'white'  -> auth screens (login, register, ...)
// 'tinted' -> app screens such as Home (light grey + stronger lace)
export type BrandBackgroundTone = 'white' | 'tinted';

export const LACE_SIZE = widthPercentage(85);

const TONES: Record<BrandBackgroundTone, { color: string; laceOpacity: number }> = {
  white: { color: '#FFFFFF', laceOpacity: 0.06 },
  tinted: { color: brandColors.background, laceOpacity: 0.09 },
};

export const brandBackgroundColor = (tone: BrandBackgroundTone = 'white') =>
  TONES[tone].color;

type Props = {
  tone?: BrandBackgroundTone;
  hideLace?: boolean;
};

// Screen background: flat colour + the geometric lace bleeding off the
// top corner on the logo side. Render it as the first child of the screen.
const BrandBackground = ({ tone = 'white', hideLace }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const { color, laceOpacity } = TONES[tone];

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: color }]}
    >
      {!hideLace && (
        <View style={[styles.lace, isRTL ? styles.laceRight : styles.laceLeft]}>
          <GeometricLace size={LACE_SIZE} color={Colors.lace} opacity={laceOpacity} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  lace: { position: 'absolute', top: -LACE_SIZE * 0.3 },
  laceRight: { right: -LACE_SIZE * 0.3 },
  laceLeft: { left: -LACE_SIZE * 0.3 },
});

export default BrandBackground;
