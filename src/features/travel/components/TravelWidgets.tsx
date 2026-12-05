import React, { useRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TRAVEL_TEST_DATA } from '@/testData';
import { BORDER, useRow } from '@/features/travel/components/TravelForm';
import { formatAmount } from '@/features/travel/hooks/useTravelJourney';

// Navy bar with a label and an amount (step footers, payment).
export const TotalBar = ({
  label,
  amount,
  hint,
}: {
  label: string;
  amount: number;
  hint?: string;
}) => {
  const row = useRow();
  return (
    <View style={[row, styles.totalBar]}>
      <View>
        <TranslatedText style={styles.totalLabel}>{label}</TranslatedText>
        {hint && <TranslatedText style={styles.totalHint}>{hint}</TranslatedText>}
      </View>
      <View style={[row, styles.totalValue]}>
        <TranslatedText style={styles.totalAmount}>{formatAmount(amount)}</TranslatedText>
        <TranslatedText style={styles.totalCurrency}>{TRAVEL_TEST_DATA.currency}</TranslatedText>
      </View>
    </View>
  );
};

// One box per digit over a hidden input. Digits always read left to right.
export const OtpBoxes = ({
  length,
  value,
  onChange,
  error,
  autoFocus,
  secure,
  activeColor = brandColors.brandBlue,
}: {
  length: number;
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
  autoFocus?: boolean;
  secure?: boolean; // show • instead of the digits (payment codes)
  activeColor?: string;
}) => {
  const ref = useRef<React.ComponentRef<typeof TextInput>>(null);
  return (
    <Pressable onPress={() => ref.current?.focus()} style={styles.otpRow}>
      {Array.from({ length }).map((_, i) => {
        const active = i === value.length;
        return (
          <View
            key={i}
            style={[
              styles.otpBox,
              { width: widthPercentage(length > 4 ? 11 : 13) },
              active && { borderColor: activeColor },
              error && styles.otpError,
            ]}
          >
            <TranslatedText style={[styles.otpDigit, error && { color: brandColors.error }]}>
              {value[i] ? (secure ? '•' : value[i]) : ''}
            </TranslatedText>
          </View>
        );
      })}
      <TextInput
        ref={ref}
        value={value}
        onChangeText={t => onChange(t.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        maxLength={length}
        autoFocus={autoFocus}
        textContentType="oneTimeCode"
        caretHidden
        contextMenuHidden
        style={styles.hiddenInput}
      />
    </Pressable>
  );
};

export const BottomSheet = ({
  visible,
  onClose,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) => {
  // Keep the sheet's button above the Android navigation bar.
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.sheetRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: heightPercentage(2) + bottom }]}>
          <View style={styles.grabber} />
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// Centered dialog with a spinner (payment confirmation).
export const LoadingDialog = ({
  visible,
  title,
  message,
}: {
  visible: boolean;
  title: string;
  message?: string;
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.dialogRoot}>
      <View style={styles.dialog}>
        <ActivityIndicator size="large" color={brandColors.bankily} />
        <TranslatedText style={styles.dialogTitle}>{title}</TranslatedText>
        {message && <TranslatedText style={styles.dialogText}>{message}</TranslatedText>}
      </View>
    </View>
  </Modal>
);

// Two-column grid of small label / value cells (traveller details).
export const InfoGrid = ({ items }: { items: { label: string; value?: string; warn?: boolean }[] }) => {
  const row = useRow();
  const isRTL = useRTLDirection();
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  return (
    <View style={[row, styles.grid]}>
      {items.map(it => (
        <View key={it.label} style={[styles.cell, it.warn && styles.cellWarn]}>
          <TranslatedText style={[styles.cellLabel, align]}>{it.label}</TranslatedText>
          <TranslatedText style={[styles.cellValue, align, it.warn && { color: brandColors.error }]}>
            {it.value || '-'}
          </TranslatedText>
        </View>
      ))}
    </View>
  );
};

export const Avatar = ({ name, tone = 'success' }: { name?: string; tone?: 'success' | 'warning' | 'info' }) => {
  const initials = (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
  const c =
    tone === 'warning'
      ? { bg: brandColors.warningBg, fg: brandColors.warning }
      : tone === 'info'
      ? { bg: brandColors.surfaceTint, fg: brandColors.brandBlue }
      : { bg: '#E6F5EF', fg: brandColors.successDark };
  return (
    <View style={[styles.avatar, { backgroundColor: c.bg }]}>
      <TranslatedText style={[styles.avatarText, { color: c.fg }]}>{initials}</TranslatedText>
    </View>
  );
};

const styles = StyleSheet.create({
  totalBar: {
    backgroundColor: brandColors.headerNavy,
    borderRadius: widthPercentage(3),
    paddingHorizontal: widthPercentage(4),
    paddingVertical: heightPercentage(1.2),
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { color: 'rgba(255,255,255,0.8)', fontSize: widthPercentage(3.3) },
  totalHint: { color: 'rgba(255,255,255,0.6)', fontSize: widthPercentage(2.8) },
  totalValue: { alignItems: 'baseline', gap: widthPercentage(1) },
  totalAmount: { color: '#FFFFFF', fontSize: widthPercentage(5), fontWeight: '700' },
  totalCurrency: { color: '#FFFFFF', fontSize: widthPercentage(3.4) },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: widthPercentage(2),
    marginVertical: heightPercentage(1.5),
  },
  otpBox: {
    height: widthPercentage(13),
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: widthPercentage(2.5),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpError: { borderColor: brandColors.error, backgroundColor: '#FFF8F7' },
  otpDigit: { color: brandColors.textPrimary, fontSize: widthPercentage(5.5), fontWeight: '700' },
  // Covers the boxes so taps focus it natively; its own text is invisible.
  hiddenInput: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    color: 'transparent',
    backgroundColor: 'transparent',
    opacity: 0.011,
  },
  sheetRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(15,30,45,0.45)' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: widthPercentage(6),
    borderTopRightRadius: widthPercentage(6),
    paddingHorizontal: widthPercentage(5),
  },
  grabber: {
    alignSelf: 'center',
    width: widthPercentage(10),
    height: 4,
    borderRadius: 2,
    backgroundColor: BORDER,
    marginVertical: heightPercentage(1.2),
  },
  dialogRoot: {
    flex: 1,
    backgroundColor: 'rgba(15,30,45,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialog: {
    width: widthPercentage(75),
    backgroundColor: '#FFFFFF',
    borderRadius: widthPercentage(5),
    padding: widthPercentage(6),
    alignItems: 'center',
    gap: heightPercentage(1),
  },
  dialogTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(4.2), fontWeight: '700', textAlign: 'center' },
  dialogText: { color: brandColors.textSecondary, fontSize: widthPercentage(3.3), textAlign: 'center' },
  grid: { flexWrap: 'wrap', gap: widthPercentage(2), marginTop: heightPercentage(1.2) },
  cell: {
    width: '48.5%',
    backgroundColor: brandColors.background,
    borderRadius: widthPercentage(2.5),
    paddingHorizontal: widthPercentage(3),
    paddingVertical: heightPercentage(0.8),
  },
  cellWarn: { backgroundColor: '#FBEAE9' },
  cellLabel: { color: brandColors.textSecondary, fontSize: widthPercentage(2.8) },
  cellValue: { color: brandColors.textPrimary, fontSize: widthPercentage(3.4), fontWeight: '700' },
  avatar: {
    width: widthPercentage(10),
    height: widthPercentage(10),
    borderRadius: widthPercentage(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontWeight: '700', fontSize: widthPercentage(3.4) },
});
