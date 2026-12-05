import React from 'react';
import { StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

// Building blocks of the profile screens (design: "حسابي").

export const PROFILE_BORDER = '#E3E8EE';
export const PROFILE_RADIUS = widthPercentage(4);

export const useProfileDir = () => {
  const isRTL = useRTLDirection();
  return {
    row: { flexDirection: isRTL ? 'row-reverse' : 'row' } as const,
    align: { textAlign: isRTL ? 'right' : 'left' } as const,
  };
};

// Small grey title above a card.
export const ProfileSection = ({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) => {
  const { align } = useProfileDir();
  return (
    <View style={styles.section}>
      {title && <TranslatedText style={[styles.sectionTitle, align]}>{title}</TranslatedText>}
      <View style={styles.card}>{children}</View>
    </View>
  );
};

export const ProfileCard = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

// Design: light blue tile, navy-blue icon.
export const ICON_TILE_BG = '#E8F0F9';
export const ICON_TILE_FG = '#1F5C99';

export const IconTile = ({
  name,
  color = ICON_TILE_FG,
  bg = ICON_TILE_BG,
}: {
  name: BrandIconName;
  color?: string;
  bg?: string;
}) => (
  <View style={[styles.iconTile, { backgroundColor: bg }]}>
    <BrandIcon name={name} size={widthPercentage(5)} color={color} />
  </View>
);

// One row of a card: icon, title + subtitle, and on the far side a chevron
// (onPress), a switch (switchValue) or any `trailing` node.
export const ProfileRow = ({
  icon,
  title,
  subtitle,
  onPress,
  switchValue,
  onSwitch,
  switchDisabled,
  trailing,
  tone = 'default',
  last,
}: {
  icon: BrandIconName;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  switchValue?: boolean;
  onSwitch?: (v: boolean) => void;
  switchDisabled?: boolean;
  trailing?: React.ReactNode;
  tone?: 'default' | 'primary' | 'danger';
  last?: boolean;
}) => {
  const { row, align } = useProfileDir();
  const color =
    tone === 'danger' ? brandColors.error : tone === 'primary' ? brandColors.brandBlue : brandColors.textPrimary;
  const tile =
    tone === 'danger'
      ? { color: brandColors.error, bg: '#FBEAE9' }
      : { color: ICON_TILE_FG, bg: ICON_TILE_BG };
  const hasSwitch = switchValue !== undefined;

  const content = (
    <View style={[row, styles.row, !last && styles.rowDivider]}>
      <IconTile name={icon} color={tile.color} bg={tile.bg} />
      <View style={styles.flex}>
        <TranslatedText style={[styles.rowTitle, align, { color }]}>{title}</TranslatedText>
        {subtitle && <TranslatedText style={[styles.rowSub, align]}>{subtitle}</TranslatedText>}
      </View>
      {trailing}
      {hasSwitch && (
        <Switch
          value={switchValue}
          onValueChange={onSwitch}
          disabled={switchDisabled}
          trackColor={{ true: brandColors.brandBlue, false: '#C9D3DD' }}
          thumbColor="#FFFFFF"
        />
      )}
      {!hasSwitch && !trailing && onPress && tone === 'default' && (
        <BrandIcon name="chevron_right" size={widthPercentage(4.5)} color={brandColors.iconInactive} />
      )}
    </View>
  );

  return onPress && !hasSwitch ? (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
      {content}
    </TouchableOpacity>
  ) : (
    content
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { marginTop: heightPercentage(2.2) },
  sectionTitle: {
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3.3),
    marginBottom: heightPercentage(0.8),
    marginHorizontal: widthPercentage(1),
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: PROFILE_RADIUS,
    borderWidth: 1,
    borderColor: PROFILE_BORDER,
    paddingHorizontal: widthPercentage(3.5),
  },
  iconTile: {
    width: widthPercentage(10.5),
    height: widthPercentage(10.5),
    borderRadius: widthPercentage(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { alignItems: 'center', gap: widthPercentage(3), paddingVertical: heightPercentage(1.5) },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: PROFILE_BORDER },
  rowTitle: { fontSize: widthPercentage(3.9), fontWeight: '700' },
  rowSub: { color: brandColors.textSecondary, fontSize: widthPercentage(3), marginTop: 2 },
});
