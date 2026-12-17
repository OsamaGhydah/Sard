import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Icon, { IconName } from './Icon';
import BookMark from './BookMark';
import { colors, coverShadow, fonts, radius, spacing, type } from './theme';
import type { Book } from '@/shared/data/types';

// ---------- Text ----------

type Variant = keyof typeof type;

export const T = ({
  v = 'bodyMd',
  color = colors.onSurface,
  style,
  ...rest
}: TextProps & { v?: Variant; color?: string }) => (
  <Text {...rest} style={[type[v], { color }, style]} />
);

// ---------- Buttons ----------

type ButtonProps = {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  variant?: 'primary' | 'outline' | 'accent' | 'tonal';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
};

export const Button = ({
  label,
  onPress,
  icon,
  variant = 'primary',
  loading,
  disabled,
  style,
  compact,
}: ButtonProps) => {
  const v = buttonVariants[variant];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        { backgroundColor: v.bg, borderColor: v.border },
        (pressed || off) && { opacity: off ? 0.55 : 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon && <Icon name={icon} size={18} color={v.fg} />}
          <T v="labelLg" color={v.fg}>
            {label}
          </T>
        </>
      )}
    </Pressable>
  );
};

const buttonVariants = {
  primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
  accent: { bg: colors.secondary, fg: colors.onSecondary, border: colors.secondary },
  outline: {
    bg: colors.surfaceContainerLowest,
    fg: colors.onSurface,
    border: colors.outlineVariant,
  },
  tonal: {
    bg: colors.surfaceContainerHigh,
    fg: colors.primary,
    border: colors.surfaceContainerHigh,
  },
};

export const IconButton = ({
  icon,
  onPress,
  label,
  color = colors.onSurface,
  size = 22,
  filled,
  style,
}: {
  icon: IconName;
  onPress?: () => void;
  label: string;
  color?: string;
  size?: number;
  filled?: boolean;
  style?: StyleProp<ViewStyle>;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    hitSlop={8}
    onPress={onPress}
    style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }, style]}
  >
    <Icon name={icon} size={size} color={color} filled={filled} />
  </Pressable>
);

// ---------- Inputs ----------

type FieldProps = TextInputProps & {
  label: string;
  icon: IconName;
  error?: string;
  secure?: boolean;
  trailing?: React.ReactNode;
};

export const TextField = ({ label, icon, error, secure, trailing, style, ...rest }: FieldProps) => {
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <View style={styles.rowBetween}>
        <T v="labelMd">{label}</T>
        {trailing}
      </View>
      <View
        style={[
          styles.inputWrap,
          focused && { borderColor: colors.primary },
          !!error && { borderColor: colors.error },
        ]}
      >
        <Icon name={icon} size={18} color={colors.onSurfaceVariant} />
        <TextInput
          {...rest}
          accessibilityLabel={label}
          secureTextEntry={secure && hidden}
          placeholderTextColor={colors.outline}
          onFocus={e => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={[styles.input, style]}
        />
        {secure && (
          <IconButton
            icon={hidden ? 'eye' : 'eye_off'}
            label={hidden ? 'Show password' : 'Hide password'}
            size={18}
            color={colors.onSurfaceVariant}
            onPress={() => setHidden(h => !h)}
          />
        )}
      </View>
      {!!error && (
        <T v="bodySm" color={colors.error}>
          {error}
        </T>
      )}
    </View>
  );
};

// ---------- Book cover ----------

// Covers are drawn from the book's colours, so the app works fully offline.
export const BookCover = ({
  book,
  width,
  style,
}: {
  book: Book;
  width: number;
  style?: StyleProp<ViewStyle>;
}) => {
  const height = width * 1.5;
  const small = width < 80;
  return (
    <View
      accessibilityLabel={`Cover of ${book.title}`}
      style={[
        styles.cover,
        coverShadow,
        { width, height, backgroundColor: book.cover.background },
        style,
      ]}
    >
      <View style={[styles.coverSpine, { backgroundColor: book.cover.accent }]} />
      <View style={[styles.coverRule, { backgroundColor: book.cover.accent }]} />
      <Text
        numberOfLines={small ? 3 : 4}
        style={{
          fontFamily: fonts.serif,
          fontWeight: '600',
          color: book.cover.accent,
          fontSize: Math.max(9, width * 0.12),
          lineHeight: Math.max(11, width * 0.145),
        }}
      >
        {book.title}
      </Text>
      {!small && (
        <Text
          numberOfLines={1}
          style={{
            fontFamily: fonts.sans,
            color: book.cover.accent,
            opacity: 0.8,
            fontSize: Math.max(8, width * 0.07),
            marginTop: 'auto',
          }}
        >
          {book.author}
        </Text>
      )}
    </View>
  );
};

// ---------- Small pieces ----------

export const ProgressBar = ({
  value,
  color = colors.secondary,
  track = colors.surfaceContainerHighest,
  height = 4,
}: {
  value: number;
  color?: string;
  track?: string;
  height?: number;
}) => (
  <View
    accessibilityRole="progressbar"
    accessibilityValue={{ min: 0, max: 100, now: Math.round(value) }}
    style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}
  >
    <View
      style={{
        width: `${Math.min(100, Math.max(0, value))}%`,
        height: '100%',
        backgroundColor: color,
      }}
    />
  </View>
);

export const Chip = ({
  label,
  active,
  onPress,
  icon,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: IconName;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected: !!active }}
    onPress={onPress}
    style={[
      styles.chip,
      active && { backgroundColor: colors.secondary, borderColor: colors.secondary },
    ]}
  >
    {icon && <Icon name={icon} size={14} color={active ? colors.onSecondary : colors.secondary} />}
    <T v="labelMd" color={active ? colors.onSecondary : colors.onSurface}>
      {label}
    </T>
  </Pressable>
);

export const Rating = ({ value, style }: { value: number; style?: StyleProp<TextStyle> }) => (
  <View style={styles.row}>
    <Icon name="star" size={13} color={colors.warning} />
    <T v="monoSm" color={colors.onSurface} style={[{ marginLeft: 3 }, style]}>
      {value.toFixed(1)}
    </T>
  </View>
);

export const SectionHeader = ({
  title,
  action,
  onAction,
  meta,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  meta?: string;
}) => (
  <View style={[styles.rowBetween, { marginBottom: spacing.md }]}>
    <T v="headlineMd">{title}</T>
    {action ? (
      <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
        <T v="labelMd" color={colors.secondary}>
          {action}
        </T>
      </Pressable>
    ) : meta ? (
      <T v="labelSm" color={colors.onSurfaceVariant}>
        {meta}
      </T>
    ) : null}
  </View>
);

export const EmptyState = ({
  icon,
  title,
  body,
  action,
  onAction,
}: {
  icon: IconName;
  title: string;
  body: string;
  action?: string;
  onAction?: () => void;
}) => (
  <View style={styles.empty}>
    <View style={styles.emptyIcon}>
      <Icon name={icon} size={32} color={colors.secondary} />
    </View>
    <T v="headlineMd" style={{ textAlign: 'center' }}>
      {title}
    </T>
    <T v="bodyMd" color={colors.onSurfaceVariant} style={{ textAlign: 'center' }}>
      {body}
    </T>
    {action && <Button label={action} onPress={onAction} style={{ marginTop: spacing.md }} />}
  </View>
);

export const Brand = ({ size = 'md' }: { size?: 'md' | 'lg' }) => (
  <View style={styles.row}>
    <View style={[styles.brandMark, size === 'lg' && { width: 40, height: 40 }]}>
      <BookMark size={size === 'lg' ? 30 : 24} />
    </View>
    <T v={size === 'lg' ? 'headlineMd' : 'headlineSm'} color={colors.primary} style={{ marginLeft: spacing.sm }}>
      SARD
    </T>
  </View>
);

export const Avatar = ({ name, color, size = 36 }: { name: string; color: string; size?: number }) => {
  const initials = name
    .split(' ')
    .map(p => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: '#FFFFFF', fontFamily: fonts.sansMedium, fontWeight: '600', fontSize: size * 0.38 }}>
        {initials}
      </Text>
    </View>
  );
};

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    minHeight: 48,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  buttonCompact: { minHeight: 40, paddingHorizontal: spacing.lg },
  iconButton: { padding: spacing.xs, alignItems: 'center', justifyContent: 'center' },
  field: { gap: spacing.xs },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLowest,
    minHeight: 48,
  },
  input: { flex: 1, ...type.bodyMd, color: colors.onSurface, paddingVertical: spacing.md },
  cover: { borderRadius: radius.cover, padding: '9%', overflow: 'hidden' },
  coverSpine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, opacity: 0.5 },
  coverRule: { width: '30%', height: 2, borderRadius: 1, marginBottom: '10%', opacity: 0.8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLowest,
  },
  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.section, paddingHorizontal: spacing.xl },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
