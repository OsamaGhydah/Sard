// Small building blocks shared by every issuance step.
// Mobile adaptation of the desktop Figma: same tokens, stacked layout,
// and the "Order summary" side card becomes a sticky bottom bar.

import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import Fonts from '@/shared/theme/typography';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';

import { CURRENCY, formatAmount } from '../data/catalog';
import { createStyles } from './IssuanceUI.styles';

export const useIssuanceStyles = () => {
  const Colors = useColors();
  const isRTL = useRTLDirection() as boolean;
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const row = { flexDirection: isRTL ? 'row-reverse' : 'row' } as const;
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  return { Colors, isRTL, styles, row, align };
};

/* ---------- Page title ---------- */

// `accent` is the highlighted (blue) part of the title, e.g. "Search for your" + "vehicle?".
export const PageTitle = ({ title, accent, subtitle }: { title: string; accent?: string; subtitle?: string }) => {
  const { styles, row, align } = useIssuanceStyles();
  return (
    <View style={styles.pageTitleWrap}>
      <View style={[row, { flexWrap: 'wrap', columnGap: 6 }]}>
        <TranslatedText style={styles.pageTitle}>{title}</TranslatedText>
        {!!accent && <TranslatedText style={[styles.pageTitle, styles.pageTitleAccent]}>{accent}</TranslatedText>}
      </View>
      {!!subtitle && (
        <TranslatedText style={[styles.pageSubtitle, align]}>{subtitle}</TranslatedText>
      )}
    </View>
  );
};

/* ---------- Section card ---------- */

type SectionProps = {
  title?: string;
  subtitle?: string;
  badge?: string; // e.g. "Step 1 of 3", "{done} / {total}"
  badgeParams?: Record<string, string>;
  icon?: BrandIconName;
  children?: React.ReactNode;
  style?: ViewStyle;
  muted?: boolean;
};

export const Section = ({ title, subtitle, badge, badgeParams, icon, children, style, muted }: SectionProps) => {
  const { Colors, styles, row, align } = useIssuanceStyles();
  return (
    <View style={[styles.card, style]}>
      {(title || badge) && (
        <View style={[row, styles.cardHeader]}>
          {icon && (
            <View style={styles.cardIcon}>
              <BrandIcon name={icon} size={18} color={muted ? Colors.iconInactive : Colors.secondary} />
            </View>
          )}
          <View style={styles.flex1}>
            {!!title && (
              <View style={[row, { alignItems: 'center', gap: 8 }]}>
                {/* Blue accent bar on the leading edge (mobile design). */}
                {!icon && <View style={styles.cardTitleBar} />}
                <TranslatedText style={[styles.cardTitle, align, muted && styles.mutedTitle]}>
                  {title}
                </TranslatedText>
              </View>
            )}
            {!!subtitle && (
              <TranslatedText style={[styles.cardSubtitle, align]}>{subtitle}</TranslatedText>
            )}
          </View>
          {!!badge && (
            <View style={styles.badge}>
              <TrText style={styles.badgeText} params={badgeParams}>{badge}</TrText>
            </View>
          )}
        </View>
      )}
      {children}
    </View>
  );
};

/* ---------- Field ---------- */

type FieldProps = {
  label: string;
  icon?: BrandIconName;
  locked?: boolean;
  error?: string;
  hint?: string; // helper text under the field, hidden while there is an error
  required?: boolean;
  tag?: Tag; // small pill after the label, e.g. "Edited"
  containerStyle?: ViewStyle; // e.g. half width in a 2-column grid
  params?: Record<string, string>; // fills {placeholders} in error / hint
  invalid?: boolean; // red border without a message (message shown elsewhere)
} & TextInputProps;

// Translated text with {placeholders} filled after translation, so the
// translation key stays fixed (TranslatedText would register every value as a key).
export const TrText = ({
  children,
  params,
  style,
}: {
  children: string;
  params?: Record<string, string>;
  style?: any;
}) => {
  const isRTL = useRTLDirection() as boolean;
  if (!params) return <TranslatedText style={style}>{children}</TranslatedText>;
  const text = Object.entries(params).reduce(
    (s, [k, v]) => s.split(`{${k}}`).join(v),
    translateKey(children),
  );
  return <Text style={[{ fontFamily: isRTL ? Fonts.Arabic : Fonts.primary }, style]}>{text}</Text>;
};

export type Tag = { text: string; tone: 'success' | 'warning' | 'error' };

export const Pill = ({ text, tone }: Tag) => {
  const { Colors, styles } = useIssuanceStyles();
  const c = {
    success: { bg: '#E2F3EC', fg: Colors.successDark },
    warning: { bg: Colors.warningBg, fg: Colors.warning },
    error: { bg: '#FBECEA', fg: Colors.errorDark },
  }[tone];
  return (
    <View style={[styles.pill, { backgroundColor: c.bg }]}>
      <TranslatedText style={[styles.pillText, { color: c.fg }]}>{text}</TranslatedText>
    </View>
  );
};

const FieldLabel = ({ label, required, tag }: { label: string; required?: boolean; tag?: Tag }) => {
  const { styles, row, align } = useIssuanceStyles();
  return (
    <View style={[row, { alignItems: 'center', gap: 6, marginBottom: 6 }]}>
      <TranslatedText style={[styles.fieldLabel, align, { marginBottom: 0, flexShrink: 1 }]} numberOfLines={1}>
        {label}
      </TranslatedText>
      {required && <Text style={styles.required}>*</Text>}
      {tag && <Pill {...tag} />}
    </View>
  );
};

export const EDITED_TAG: Tag = { text: 'Edited', tone: 'warning' };

export const Field = ({
  label,
  icon,
  locked,
  error,
  hint,
  required,
  tag,
  containerStyle,
  params,
  invalid,
  style,
  onFocus,
  onBlur,
  ...input
}: FieldProps) => {
  const { Colors, styles, row, align, isRTL } = useIssuanceStyles();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, containerStyle]}>
      <FieldLabel label={label} required={required} tag={tag} />
      <View
        style={[
          row,
          styles.inputBox,
          locked && styles.inputLocked,
          focused && styles.inputFocused,
          (!!error || invalid) && styles.inputError,
        ]}
      >
        {(locked || icon) && (
          <BrandIcon
            name={locked ? 'lock' : icon!}
            size={18}
            color={error ? Colors.error : focused ? Colors.secondary : locked ? Colors.iconInactive : Colors.textMuted}
          />
        )}
        <TextInput
          editable={!locked}
          placeholderTextColor={Colors.iconInactive}
          style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }, locked && styles.inputTextLocked, style]}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...input}
        />
      </View>
      {error ? (
        <TrText style={[styles.errorText, align]} params={params}>{error}</TrText>
      ) : hint ? (
        <TrText style={[styles.hintText, align]} params={params}>{hint}</TrText>
      ) : null}
    </View>
  );
};

/* ---------- Select (field that opens a list sheet) ---------- */

export const Select = ({
  label,
  value,
  options,
  onChange,
  icon,
  tag,
  containerStyle,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  icon?: BrandIconName;
  tag?: Tag;
  containerStyle?: ViewStyle;
}) => {
  const { Colors, styles, row, align } = useIssuanceStyles();
  const [open, setOpen] = useState(false);
  // Keep a registry value that is not in our list selectable.
  const list = options.includes(value) || !value ? options : [value, ...options];
  return (
    <View style={[styles.field, containerStyle]}>
      <FieldLabel label={label} tag={tag} />
      <TouchableOpacity style={[row, styles.inputBox]} onPress={() => setOpen(true)} activeOpacity={0.7}>
        {icon && <BrandIcon name={icon} size={18} color={Colors.textMuted} />}
        <TranslatedText style={[styles.input, align]} numberOfLines={1}>
          {value || 'Select'}
        </TranslatedText>
        <View style={{ transform: [{ rotate: '90deg' }] }}>
          <BrandIcon name="chevron_right" size={16} color={Colors.textMuted} />
        </View>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={[styles.sheet, { maxHeight: '70%' }]}>
            <View style={[styles.sheetHandle, { alignSelf: 'center' }]} />
            <TranslatedText style={[styles.sheetTitle, align, { marginBottom: 8 }]}>{label}</TranslatedText>
            <ScrollView>
              {list.map(o => {
                const active = o === value;
                return (
                  <TouchableOpacity
                    key={o}
                    style={[row, styles.selectRow, active && styles.selectRowActive]}
                    onPress={() => {
                      onChange(o);
                      setOpen(false);
                    }}
                  >
                    <TranslatedText style={[styles.flex1, styles.docTitle, align, !active && { fontWeight: '400' }]}>
                      {o}
                    </TranslatedText>
                    {active && <BrandIcon name="check" size={18} color={Colors.secondary} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

/* ---------- Toggle row ---------- */

export const ToggleRow = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => {
  const { Colors, styles, row, align } = useIssuanceStyles();
  return (
    <View style={[row, { alignItems: 'center', gap: 10, paddingVertical: 4 }]}>
      <TranslatedText style={[styles.flex1, styles.docTitle, align, { fontWeight: '400' }]}>{label}</TranslatedText>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: Colors.secondary, false: '#D5DCE3' }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
};

/* ---------- Progress bar ---------- */

export const ProgressBar = ({ value, total }: { value: number; total: number }) => {
  const { Colors, styles, isRTL } = useIssuanceStyles();
  const pct = total ? Math.min(100, (value / total) * 100) : 0;
  return (
    <View style={styles.progressTrack}>
      <View
        style={[
          styles.progressFill,
          { width: `${pct}%`, backgroundColor: value === total ? Colors.success : Colors.secondary },
          isRTL ? { alignSelf: 'flex-end' } : null,
        ]}
      />
    </View>
  );
};

/* ---------- Banner ---------- */

type BannerTone = 'info' | 'success' | 'warning' | 'error';

// `params` fills {placeholders} after translation, e.g. text "The vehicle {plate} …".
export const Banner = ({
  tone = 'info',
  text,
  icon,
  params,
}: {
  tone?: BannerTone;
  text: string;
  icon?: BrandIconName;
  params?: Record<string, string>;
}) => {
  const { Colors, styles, row, align, isRTL } = useIssuanceStyles();
  const palette = {
    info: { bg: Colors.surfaceTint, fg: Colors.secondary, icon: 'lock' },
    success: { bg: '#E8F5EF', fg: Colors.successDark, icon: 'check_circle' },
    warning: { bg: Colors.warningBg, fg: Colors.warning, icon: 'clock' },
    error: { bg: '#FBECEA', fg: Colors.errorDark, icon: 'alert_circle' },
  }[tone];
  return (
    <View style={[row, styles.banner, { backgroundColor: palette.bg }]}>
      <BrandIcon name={(icon ?? palette.icon) as BrandIconName} size={18} color={palette.fg} />
      {params ? (
        <Text style={[styles.bannerText, align, { color: palette.fg, fontFamily: isRTL ? Fonts.Arabic : Fonts.primary }]}>
          {Object.entries(params).reduce((s, [k, v]) => s.replace(`{${k}}`, v), translateKey(text))}
        </Text>
      ) : (
        <TranslatedText style={[styles.bannerText, align, { color: palette.fg }]}>{text}</TranslatedText>
      )}
    </View>
  );
};

/* ---------- Segmented control ---------- */

export const Segmented = <T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) => {
  const { styles, row } = useIssuanceStyles();
  return (
    <View style={[row, styles.segmented]}>
      {options.map(o => (
        <TouchableOpacity
          key={o.value}
          style={[styles.segment, value === o.value && styles.segmentActive]}
          onPress={() => onChange(o.value)}
        >
          <TranslatedText style={[styles.segmentText, value === o.value && styles.segmentTextActive]}>
            {o.label}
          </TranslatedText>
        </TouchableOpacity>
      ))}
    </View>
  );
};

/* ---------- Key / value row ---------- */

export const InfoRow = ({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) => {
  const { styles, row } = useIssuanceStyles();
  return (
    <View style={[row, styles.infoRow]}>
      <TranslatedText style={styles.infoLabel}>{label}</TranslatedText>
      <Text style={[styles.infoValue, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
};

/* ---------- Button ---------- */

// Same look as the travel journey's PrimaryAction. The shared PrimaryButton
// has no disabled style (white text on nothing), so it disappears when disabled.
export const ActionButton = ({
  name,
  onPress,
  disabled,
  loading,
  style,
  params,
}: {
  name: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: any;
  params?: Record<string, string>;
}) => {
  const { styles } = useIssuanceStyles();
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[styles.action, disabled && styles.actionDisabled, style]}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <TrText style={styles.actionText} params={params}>
          {name}
        </TrText>
      )}
    </TouchableOpacity>
  );
};

/* ---------- Money ---------- */

export const money = (n: number) => `${formatAmount(n)} ${CURRENCY}`;

/* ---------- Sticky summary bar (replaces the desktop "Order summary") ---------- */

type SummaryBarProps = {
  priceLabel?: string;
  price?: number;
  cta: string;
  ctaParams?: Record<string, string>;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  hint?: string;
};

export const SummaryBar = ({ priceLabel, price, cta, ctaParams, onPress, disabled, loading, hint }: SummaryBarProps) => {
  const { styles, row } = useIssuanceStyles();
  return (
    <View style={styles.summaryBar}>
      {price !== undefined && price > 0 && (
        <View style={[row, styles.summaryPriceRow]}>
          <TranslatedText style={styles.summaryLabel}>{priceLabel ?? 'Estimated price'}</TranslatedText>
          <Text style={styles.summaryPrice}>{money(price)}</Text>
        </View>
      )}
      {!!hint && <TranslatedText style={styles.summaryHint}>{hint}</TranslatedText>}
      <ActionButton name={cta} params={ctaParams} onPress={onPress} disabled={disabled} loading={loading} style={styles.summaryButton} />
    </View>
  );
};
