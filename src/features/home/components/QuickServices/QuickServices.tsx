import React, { useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { smallTextSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { HOME_BORDER, HOME_RADIUS, HOME_TILE, rowDir } from '../homeStyles';

export type QuickService = {
  key: string;
  icon: BrandIconName;
  label: string;
  onPress: () => void;
};

type Props = {
  // The first one is highlighted (navy), as in the design.
  services: QuickService[];
};

const QuickServices = ({ services }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <View style={[styles.row, rowDir(isRTL)]}>
      {services.map((s, i) => {
        const primary = i === 0;
        return (
          <TouchableOpacity
            key={s.key}
            style={[styles.tile, primary && styles.tilePrimary]}
            onPress={s.onPress}
            accessibilityRole="button"
          >
            <View style={[styles.iconTile, primary && styles.iconTilePrimary]}>
              <BrandIcon
                name={s.icon}
                size={19}
                color={primary ? Colors.white : Colors.primary}
              />
            </View>
            <TranslatedText style={[styles.label, primary && styles.labelPrimary]}>
              {s.label}
            </TranslatedText>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    row: { gap: widthPercentage(2.5) },
    tile: {
      flex: 1,
      alignItems: 'center',
      gap: heightPercentage(0.7),
      paddingVertical: heightPercentage(1.3),
      paddingHorizontal: widthPercentage(1),
      borderRadius: HOME_RADIUS,
      borderWidth: 1,
      borderColor: HOME_BORDER,
      backgroundColor: theme.white,
    },
    tilePrimary: { backgroundColor: theme.primary, borderColor: theme.primary },
    iconTile: {
      width: HOME_TILE * 0.85,
      height: HOME_TILE * 0.85,
      borderRadius: HOME_RADIUS * 0.6,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceTint,
    },
    iconTilePrimary: { backgroundColor: 'rgba(255,255,255,0.12)' },
    label: { textAlign: 'center', fontSize: smallTextSize * 0.85, color: theme.primary },
    labelPrimary: { color: theme.white },
  });

export default QuickServices;
