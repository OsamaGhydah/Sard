import React from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { STATUS_META } from '@/features/claims/utils/claimHelpers';
import type { ClaimStatus } from '@/features/claims/types';

// Building blocks of the claims screens.

export const BORDER = '#E3E8EE';
export const TINT = '#E8F0F9';
export const TINT_FG = '#1F5C99';

export const useDir = () => {
  const isRTL = useRTLDirection();
  return {
    isRTL,
    row: { flexDirection: isRTL ? 'row-reverse' : 'row' } as const,
    align: { textAlign: isRTL ? 'right' : 'left' } as const,
  };
};

export const Card = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export const IconTile = ({
  name,
  size = widthPercentage(10.5),
  color = TINT_FG,
  bg = TINT,
}: {
  name: BrandIconName;
  size?: number;
  color?: string;
  bg?: string;
}) => (
  <View style={[styles.tile, { width: size, height: size, backgroundColor: bg }]}>
    <BrandIcon name={name} size={size * 0.48} color={color} />
  </View>
);

// Blue accent bar + title (+ "*" when required) + optional subtitle.
export const SectionTitle = ({
  title,
  subtitle,
  required,
  aside,
}: {
  title: string;
  subtitle?: string;
  required?: boolean;
  aside?: React.ReactNode;
}) => {
  const { row, align } = useDir();
  return (
    <View style={styles.sectionTitle}>
      <View style={[row, styles.center]}>
        <View style={[row, styles.center, styles.flex]}>
          <View style={styles.accent} />
          <TranslatedText style={styles.sectionText}>{title}</TranslatedText>
          {required && <TranslatedText style={styles.star}> *</TranslatedText>}
        </View>
        {aside}
      </View>
      {subtitle && <TranslatedText style={[styles.sectionSub, align]}>{subtitle}</TranslatedText>}
    </View>
  );
};

export const StatusBadge = ({ status }: { status: ClaimStatus }) => {
  const { row } = useDir();
  const m = STATUS_META[status];
  return (
    <View style={[row, styles.badge, { backgroundColor: m.bg }]}>
      <View style={[styles.dot, { backgroundColor: m.fg }]} />
      <TranslatedText style={[styles.badgeText, { color: m.fg }]}>{m.label}</TranslatedText>
    </View>
  );
};

export const InfoRow = ({ label, value, strong }: { label: string; value?: string; strong?: boolean }) => {
  const { row } = useDir();
  return (
    <View style={[row, styles.infoRow]}>
      <TranslatedText style={styles.infoLabel}>{label}</TranslatedText>
      <TranslatedText style={[styles.infoValue, strong && styles.infoStrong]} numberOfLines={1}>
        {value || '-'}
      </TranslatedText>
    </View>
  );
};

type NoteTone = 'info' | 'error' | 'warning';
const NOTE: Record<NoteTone, { bg: string; fg: string; border: string; icon: BrandIconName }> = {
  info: { bg: '#F2F7FC', fg: brandColors.navy, border: '#DCE8F4', icon: 'info' },
  error: { bg: '#FBEAE9', fg: brandColors.errorDark, border: '#F3C8C4', icon: 'alert_circle' },
  warning: { bg: brandColors.warningBg, fg: brandColors.warning, border: '#F2D9A8', icon: 'alert_circle' },
};

export const Note = ({ text, tone = 'info', style }: { text: string; tone?: NoteTone; style?: any }) => {
  const { row, align } = useDir();
  const t = NOTE[tone];
  return (
    <View style={[row, styles.note, { backgroundColor: t.bg, borderColor: t.border }, style]}>
      <BrandIcon name={t.icon} size={widthPercentage(4.4)} color={t.fg} />
      <TranslatedText style={[styles.noteText, align, { color: t.fg }]}>{text}</TranslatedText>
    </View>
  );
};

export const Button = ({
  label,
  onPress,
  disabled,
  loading,
  variant = 'primary',
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'outline';
  style?: any;
}) => (
  <TouchableOpacity
    activeOpacity={0.85}
    onPress={onPress}
    disabled={disabled || loading}
    style={[
      styles.button,
      variant === 'outline' ? styles.buttonOutline : styles.buttonPrimary,
      disabled && (variant === 'outline' ? styles.dim : styles.buttonDisabled),
      style,
    ]}
  >
    {loading ? (
      <ActivityIndicator color="#FFFFFF" />
    ) : (
      <TranslatedText style={variant === 'outline' ? styles.buttonTextOutline : styles.buttonText}>
        {label}
      </TranslatedText>
    )}
  </TouchableOpacity>
);

// Pinned bottom area. `withInset` adds the system bar height (screens shown
// without the tab bar).
export const Footer = ({ children, withInset }: { children: React.ReactNode; withInset?: boolean }) => {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[styles.footer, { paddingBottom: heightPercentage(1.5) + (withInset ? bottom : 0) }]}>
      {children}
    </View>
  );
};

// "summary · progress %" strip above the footer buttons (new claim).
export const ProgressStrip = ({ text, percent }: { text: string; percent: number }) => {
  const { row } = useDir();
  return (
    <View style={[row, styles.strip]}>
      <IconTile name="file_text" size={widthPercentage(8)} />
      <TranslatedText style={styles.stripText} numberOfLines={1}>
        {text}
      </TranslatedText>
      <TranslatedText style={styles.stripPercent}>{`${percent}%`}</TranslatedText>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center' },
  dim: { opacity: 0.45 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: widthPercentage(4),
    borderWidth: 1,
    borderColor: BORDER,
    padding: widthPercentage(4),
  },
  tile: { borderRadius: widthPercentage(3), alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { marginBottom: heightPercentage(1.2) },
  accent: {
    width: 3,
    height: widthPercentage(4.6),
    borderRadius: 2,
    backgroundColor: brandColors.brandBlue,
    marginHorizontal: widthPercentage(2),
  },
  sectionText: { color: brandColors.textPrimary, fontSize: widthPercentage(4.3), fontWeight: '700' },
  star: { color: brandColors.error, fontSize: widthPercentage(4.3), fontWeight: '700' },
  sectionSub: {
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3.1),
    marginTop: heightPercentage(0.4),
    marginHorizontal: widthPercentage(2) + 3,
  },
  badge: {
    alignItems: 'center',
    gap: widthPercentage(1.2),
    borderRadius: widthPercentage(3),
    paddingHorizontal: widthPercentage(2.4),
    paddingVertical: 3,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: widthPercentage(2.9), fontWeight: '700' },
  infoRow: { justifyContent: 'space-between', alignItems: 'center', paddingVertical: heightPercentage(0.5), gap: widthPercentage(3) },
  infoLabel: { color: brandColors.textSecondary, fontSize: widthPercentage(3.2) },
  infoValue: { flexShrink: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.4) },
  infoStrong: { fontWeight: '700', fontSize: widthPercentage(3.6) },
  note: {
    gap: widthPercentage(2),
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: widthPercentage(3),
    padding: widthPercentage(3),
  },
  noteText: { flex: 1, fontSize: widthPercentage(3.1), lineHeight: widthPercentage(4.7) },
  button: {
    height: heightPercentage(6.4),
    borderRadius: widthPercentage(3.5),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: widthPercentage(4),
  },
  buttonPrimary: { backgroundColor: brandColors.navy },
  buttonDisabled: { backgroundColor: '#C9D3DD' },
  buttonOutline: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#C9D3DD' },
  buttonText: { color: '#FFFFFF', fontSize: widthPercentage(4), fontWeight: '700' },
  buttonTextOutline: { color: brandColors.navy, fontSize: widthPercentage(4), fontWeight: '700' },
  footer: {
    paddingHorizontal: mainpadding,
    paddingTop: heightPercentage(1.2),
    gap: heightPercentage(1),
    backgroundColor: brandColors.background,
  },
  strip: {
    alignItems: 'center',
    gap: widthPercentage(2.5),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    paddingHorizontal: widthPercentage(3),
    paddingVertical: heightPercentage(0.9),
  },
  stripText: { flex: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.3) },
  stripPercent: { color: brandColors.success, fontSize: widthPercentage(3.2), fontWeight: '700' },
});
