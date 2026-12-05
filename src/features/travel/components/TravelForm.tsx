import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import DatePicker from 'react-native-date-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { mainpadding } from '@/shared/theme/globalStyles';
import Fonts from '@/shared/theme/typography';
import { formatDate, parseDate } from '@/features/travel/utils/travelDates';

// Building blocks shared by the travel steps.

export const RADIUS = widthPercentage(4);
export const BORDER = '#E3E8EE';
export const useRow = () =>
  ({ flexDirection: useRTLDirection() ? 'row-reverse' : 'row' } as const);
const useAlign = () => ({ textAlign: useRTLDirection() ? 'right' : 'left' } as const);

// ---------------------------------------------------------------- Layout

// Scrollable step content with a footer pinned to the bottom.
export const StepScaffold = ({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
}) => {
  // The layout leaves the bottom edge to us: keep the footer above the
  // Android navigation bar / iPhone home indicator.
  const { bottom } = useSafeAreaInsets();
  return (
  <View style={styles.flex}>
    <ScrollView
      style={styles.flex}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      {children}
    </ScrollView>
    {footer && (
      <View style={[styles.footer, { paddingBottom: heightPercentage(1.5) + bottom }]}>
        {footer}
      </View>
    )}
  </View>
  );
};

// Title with an optional accent part in brand blue (the design ends titles
// with a blue word and a full stop: "Choose your coverage.").
export const StepIntro = ({
  title,
  accent,
  subtitle,
}: {
  title: string;
  accent?: string;
  subtitle?: string;
}) => {
  const align = useAlign();
  const row = useRow();
  return (
    <View style={styles.intro}>
      <View style={[row, styles.introRow]}>
        <TranslatedText style={styles.introTitle}>{title}</TranslatedText>
        {accent && (
          <TranslatedText style={[styles.introTitle, styles.introAccent]}>{accent}</TranslatedText>
        )}
      </View>
      {subtitle && (
        <TranslatedText style={[styles.introSub, align]}>{subtitle}</TranslatedText>
      )}
    </View>
  );
};

// Section heading with the blue accent bar, optional subtitle and a slot
// on the opposite side (e.g. a badge or a counter).
export const SectionTitle = ({
  title,
  subtitle,
  aside,
}: {
  title: string;
  subtitle?: string;
  aside?: React.ReactNode;
}) => {
  const row = useRow();
  const align = useAlign();
  return (
    <View style={styles.sectionTitleWrap}>
      <View style={[row, styles.center]}>
        <View style={[row, styles.center, styles.flex]}>
          <View style={styles.accent} />
          <TranslatedText style={styles.sectionTitle}>{title}</TranslatedText>
        </View>
        {aside}
      </View>
      {subtitle && (
        <TranslatedText style={[styles.sectionSub, align]}>{subtitle}</TranslatedText>
      )}
    </View>
  );
};

export const Card = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

// Legacy wrapper: card with a title (review, plans).
export const Section = ({
  title,
  icon,
  children,
}: {
  title?: string;
  icon?: BrandIconName;
  children: React.ReactNode;
}) => {
  const row = useRow();
  return (
    <Card style={styles.sectionCard}>
      {title && (
        <View style={[styles.sectionHead, row]}>
          {icon && <BrandIcon name={icon} size={widthPercentage(5)} color={brandColors.brandBlue} />}
          <TranslatedText style={styles.sectionCardTitle}>{title}</TranslatedText>
        </View>
      )}
      {children}
    </Card>
  );
};

// ---------------------------------------------------------------- Inputs

export const FieldLabel = ({ children }: { children: string }) => {
  const align = useAlign();
  return <TranslatedText style={[styles.label, align]}>{children}</TranslatedText>;
};

export const Field = ({
  label,
  value,
  onChangeText,
  icon,
  error,
  editable = true,
  style,
  ...rest
}: {
  label?: string;
  value?: string;
  onChangeText?: (t: string) => void;
  icon?: BrandIconName;
  error?: boolean;
  style?: any;
} & Omit<TextInputProps, 'style'>) => {
  const row = useRow();
  const align = useAlign();
  return (
    <View style={[styles.field, style]}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <View
        style={[
          styles.input,
          row,
          !editable && styles.inputLocked,
          error && styles.inputError,
        ]}
      >
        <TextInput
          value={value ?? ''}
          onChangeText={onChangeText}
          editable={editable}
          placeholderTextColor={brandColors.iconInactive}
          style={[styles.inputText, align]}
          {...rest}
        />
        {icon && <BrandIcon name={icon} size={widthPercentage(4.6)} color={brandColors.iconInactive} />}
      </View>
    </View>
  );
};

export const DateField = ({
  label,
  value,
  onChange,
  error,
  editable = true,
  style,
  minimumDate,
  maximumDate,
}: {
  label?: string;
  value?: string;
  onChange?: (v: string) => void;
  error?: boolean;
  editable?: boolean;
  style?: any;
  minimumDate?: Date;
  maximumDate?: Date;
}) => {
  const [open, setOpen] = useState(false);
  const row = useRow();
  const align = useAlign();
  return (
    <View style={[styles.field, style]}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <TouchableOpacity
        activeOpacity={0.8}
        disabled={!editable}
        onPress={() => setOpen(true)}
        style={[styles.input, row, !editable && styles.inputLocked, error && styles.inputError]}
      >
        <TranslatedText
          style={[styles.inputText, align, !value && { color: brandColors.iconInactive }]}
        >
          {value || 'dd/mm/yyyy'}
        </TranslatedText>
        <BrandIcon
          name="calendar"
          size={widthPercentage(4.6)}
          color={error ? brandColors.error : brandColors.iconInactive}
        />
      </TouchableOpacity>
      <DatePicker
        modal
        mode="date"
        open={open}
        date={parseDate(value) ?? new Date()}
        minimumDate={minimumDate}
        maximumDate={maximumDate}
        onConfirm={d => {
          setOpen(false);
          onChange?.(formatDate(d));
        }}
        onCancel={() => setOpen(false)}
      />
    </View>
  );
};

export const RadioRow = ({
  label,
  hint,
  selected,
  onPress,
  disabled,
}: {
  label: string;
  hint?: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}) => {
  const row = useRow();
  const align = useAlign();
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[styles.radioRow, row, selected && styles.selectedBox, disabled && styles.dim]}
    >
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected && <View style={styles.radioDot} />}
      </View>
      <View style={styles.flex}>
        <TranslatedText style={[styles.radioLabel, align]}>{label}</TranslatedText>
        {hint && <TranslatedText style={[styles.muted, align]}>{hint}</TranslatedText>}
      </View>
    </TouchableOpacity>
  );
};

export const ToggleRow = ({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) => {
  const row = useRow();
  return (
    <View style={[row, styles.center, styles.toggleRow, disabled && styles.dim]}>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ true: brandColors.brandBlue, false: '#C9D3DD' }}
        thumbColor="#FFFFFF"
      />
      <TranslatedText style={styles.toggleLabel}>{label}</TranslatedText>
    </View>
  );
};

export const Counter = ({
  value,
  onMinus,
  onPlus,
  canMinus,
  canPlus,
}: {
  value: number;
  onMinus: () => void;
  onPlus: () => void;
  canMinus: boolean;
  canPlus: boolean;
}) => {
  const row = useRow();
  return (
    <View style={[row, styles.center, styles.counter]}>
      <TouchableOpacity onPress={onMinus} disabled={!canMinus} style={[styles.counterBtn, !canMinus && styles.dim]}>
        <BrandIcon name="minus" size={widthPercentage(4)} color={brandColors.navy} />
      </TouchableOpacity>
      <TranslatedText style={styles.counterValue}>{String(value)}</TranslatedText>
      <TouchableOpacity onPress={onPlus} disabled={!canPlus} style={[styles.counterBtn, !canPlus && styles.dim]}>
        <BrandIcon name="plus" size={widthPercentage(4)} color={brandColors.navy} />
      </TouchableOpacity>
    </View>
  );
};

// ---------------------------------------------------------------- Feedback

type NoteTone = 'info' | 'success' | 'warning' | 'error';
const NOTE_TONES: Record<NoteTone, { bg: string; fg: string; icon: BrandIconName }> = {
  info: { bg: brandColors.surfaceTint, fg: brandColors.navy, icon: 'info' },
  success: { bg: '#E6F5EF', fg: brandColors.successDark, icon: 'check_circle' },
  warning: { bg: brandColors.warningBg, fg: brandColors.warning, icon: 'alert_circle' },
  error: { bg: '#FBEAE9', fg: brandColors.errorDark, icon: 'alert_circle' },
};

export const InfoNote = ({
  text,
  tone = 'info',
  icon,
  style,
}: {
  text: string;
  tone?: NoteTone;
  icon?: BrandIconName;
  style?: any;
}) => {
  const row = useRow();
  const align = useAlign();
  const t = NOTE_TONES[tone];
  return (
    <View style={[styles.note, row, { backgroundColor: t.bg }, style]}>
      <BrandIcon name={icon ?? t.icon} size={widthPercentage(4.5)} color={t.fg} />
      <TranslatedText style={[styles.noteText, align, { color: t.fg }]}>{text}</TranslatedText>
    </View>
  );
};

export const Badge = ({ text, tone = 'success' }: { text: string; tone?: NoteTone }) => {
  const row = useRow();
  const t = NOTE_TONES[tone];
  return (
    <View style={[styles.badge, row, { backgroundColor: t.bg, borderColor: t.fg }]}>
      <BrandIcon name={t.icon} size={widthPercentage(3.5)} color={t.fg} />
      <TranslatedText style={[styles.badgeText, { color: t.fg }]}>{text}</TranslatedText>
    </View>
  );
};

export const SummaryRow = ({ label, value, strong }: { label: string; value: string; strong?: boolean }) => {
  const row = useRow();
  return (
    <View style={[styles.summaryRow, row]}>
      <TranslatedText style={[styles.summaryLabel, strong && styles.strong]}>{label}</TranslatedText>
      <TranslatedText style={[styles.summaryValue, strong && styles.strong]}>{value}</TranslatedText>
    </View>
  );
};

// ---------------------------------------------------------------- Buttons

export const PrimaryAction = ({
  label,
  onPress,
  disabled,
  loading,
  variant = 'blue',
  small,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'blue' | 'navy';
  small?: boolean;
  style?: any;
}) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled || loading}
    activeOpacity={0.85}
    style={[
      styles.action,
      variant === 'navy' && styles.actionNavy,
      small && styles.actionSmall,
      disabled && styles.actionDisabled,
      style,
    ]}
  >
    {loading ? (
      <ActivityIndicator color="#FFFFFF" />
    ) : (
      <TranslatedText style={[styles.actionText, small && styles.actionTextSmall]}>{label}</TranslatedText>
    )}
  </TouchableOpacity>
);

export const TextAction = ({ label, onPress, color }: { label: string; onPress: () => void; color?: string }) => (
  <TouchableOpacity onPress={onPress} hitSlop={8}>
    <TranslatedText style={[styles.textAction, color ? { color } : null]}>{label}</TranslatedText>
  </TouchableOpacity>
);

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center' },
  dim: { opacity: 0.4 },
  scroll: { paddingHorizontal: mainpadding, paddingBottom: heightPercentage(4) },
  footer: {
    paddingHorizontal: mainpadding,
    paddingTop: heightPercentage(1.2),
    paddingBottom: heightPercentage(2),
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: BORDER,
    gap: heightPercentage(1),
  },
  intro: { marginTop: heightPercentage(2.5) },
  introTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(5.6), fontWeight: '700' },
  introRow: { flexWrap: 'wrap', columnGap: widthPercentage(1.5) },
  introAccent: { color: brandColors.brandBlue },
  introSub: { color: brandColors.textSecondary, fontSize: widthPercentage(3.5), marginTop: heightPercentage(0.4) },
  sectionTitleWrap: { marginTop: heightPercentage(3), marginBottom: heightPercentage(1.2) },
  accent: {
    width: 3,
    height: widthPercentage(4.5),
    borderRadius: 2,
    backgroundColor: brandColors.brandBlue,
    marginHorizontal: widthPercentage(2),
  },
  sectionTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(4.2), fontWeight: '700' },
  sectionSub: {
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3.2),
    marginTop: heightPercentage(0.4),
    marginHorizontal: widthPercentage(2) + 3,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS,
    borderWidth: 1,
    borderColor: BORDER,
    padding: widthPercentage(4),
  },
  sectionCard: { marginTop: heightPercentage(2) },
  sectionHead: { alignItems: 'center', gap: widthPercentage(2), marginBottom: heightPercentage(1.5) },
  sectionCardTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(4.2), fontWeight: '700' },
  field: { marginBottom: heightPercentage(1.4) },
  label: { color: brandColors.textSecondary, fontSize: widthPercentage(3.2), marginBottom: heightPercentage(0.6) },
  input: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3),
    paddingHorizontal: widthPercentage(3.5),
    height: heightPercentage(6),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    gap: widthPercentage(2),
  },
  inputLocked: { backgroundColor: brandColors.background },
  inputError: { borderColor: brandColors.error, backgroundColor: '#FFF8F7' },
  inputText: {
    flex: 1,
    color: brandColors.textPrimary,
    fontSize: widthPercentage(3.8),
    fontFamily: Fonts.primary,
    paddingVertical: 0,
  },
  selectedBox: { borderColor: brandColors.brandBlue, backgroundColor: brandColors.surfaceTint },
  radioRow: {
    alignItems: 'center',
    gap: widthPercentage(3),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3),
    padding: widthPercentage(3.5),
    marginBottom: heightPercentage(1),
  },
  radio: {
    width: widthPercentage(5),
    height: widthPercentage(5),
    borderRadius: widthPercentage(2.5),
    borderWidth: 2,
    borderColor: '#C9D3DD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: brandColors.brandBlue },
  radioDot: {
    width: widthPercentage(2.4),
    height: widthPercentage(2.4),
    borderRadius: widthPercentage(1.2),
    backgroundColor: brandColors.brandBlue,
  },
  radioLabel: { color: brandColors.textPrimary, fontSize: widthPercentage(3.8), fontWeight: '700' },
  muted: { color: brandColors.textSecondary, fontSize: widthPercentage(3.1) },
  toggleRow: { gap: widthPercentage(2), marginTop: heightPercentage(0.5) },
  toggleLabel: { flex: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.5) },
  counter: {
    gap: widthPercentage(3),
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3),
    backgroundColor: '#FFFFFF',
    paddingHorizontal: widthPercentage(1.5),
    paddingVertical: heightPercentage(0.4),
  },
  counterBtn: { padding: widthPercentage(1.5) },
  counterValue: { color: brandColors.textPrimary, fontSize: widthPercentage(4), fontWeight: '700' },
  note: {
    gap: widthPercentage(2),
    borderRadius: widthPercentage(3),
    padding: widthPercentage(3),
    marginTop: heightPercentage(1.2),
    alignItems: 'flex-start',
  },
  noteText: { flex: 1, fontSize: widthPercentage(3.2), lineHeight: widthPercentage(4.8) },
  badge: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: widthPercentage(1),
    borderWidth: 1,
    borderRadius: widthPercentage(4),
    paddingHorizontal: widthPercentage(2.5),
    paddingVertical: heightPercentage(0.3),
  },
  badgeText: { fontSize: widthPercentage(3), fontWeight: '700' },
  summaryRow: { justifyContent: 'space-between', paddingVertical: heightPercentage(0.8) },
  summaryLabel: { color: brandColors.textSecondary, fontSize: widthPercentage(3.5) },
  summaryValue: { color: brandColors.textPrimary, fontSize: widthPercentage(3.5), flexShrink: 1 },
  strong: { color: brandColors.textPrimary, fontWeight: '700', fontSize: widthPercentage(4) },
  action: {
    backgroundColor: brandColors.brandBlue,
    borderRadius: widthPercentage(3.5),
    height: heightPercentage(6.2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionNavy: { backgroundColor: brandColors.navy },
  actionSmall: { height: heightPercentage(5), paddingHorizontal: widthPercentage(4) },
  actionDisabled: { backgroundColor: '#C9D3DD' },
  actionText: { color: '#FFFFFF', fontSize: widthPercentage(4), fontWeight: '700' },
  actionTextSmall: { fontSize: widthPercentage(3.5) },
  textAction: { color: brandColors.brandBlue, fontSize: widthPercentage(3.4), fontWeight: '700' },
});
