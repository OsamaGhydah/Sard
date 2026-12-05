import React, { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import Fonts from '@/shared/theme/typography';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

const BORDER = '#E3E8EE';

export type PropsType = {
  onSubmit: (values: { password: string }) => void;
};

const PasswordField = ({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
}) => {
  const isRTL = useRTLDirection();
  const [visible, setVisible] = useState(false);
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  return (
    <View style={styles.field}>
      <TranslatedText style={[styles.label, align]}>{label}</TranslatedText>
      <View style={[styles.input, isRTL ? styles.rowRtl : styles.rowLtr, error && styles.inputError]}>
        <TextInput
          value={value}
          onChangeText={onChange}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.inputText, align]}
        />
        <TouchableOpacity onPress={() => setVisible(v => !v)} hitSlop={10}>
          <BrandIcon
            name={visible ? 'lock_open' : 'lock'}
            size={widthPercentage(4.8)}
            color={brandColors.iconInactive}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const CONSEQUENCES = [
  'Your profile and saved details are removed',
  'You will no longer see your policies, claims and quotes in the app',
  'You will be signed out on this device',
];

// Delete account (new style): warning, what gets removed, password twice and
// an explicit "I understand" before the red button unlocks.
export function DeleteAcountForm({ onSubmit }: PropsType) {
  const isRTL = useRTLDirection();
  const row = isRTL ? styles.rowRtl : styles.rowLtr;
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreed, setAgreed] = useState(false);

  const mismatch = confirmPassword.length > 0 && confirmPassword !== password;
  const valid = !!password && confirmPassword === password && agreed;

  return (
    <View style={styles.flex}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[row, styles.warning]}>
          <BrandIcon name="alert_circle" size={widthPercentage(5.5)} color={brandColors.error} />
          <View style={styles.flex}>
            <TranslatedText style={[styles.warningTitle, align]}>This cannot be undone</TranslatedText>
            <TranslatedText style={[styles.warningText, align]}>
              Deleting your account removes your access to the app permanently.
            </TranslatedText>
          </View>
        </View>

        <View style={styles.list}>
          {CONSEQUENCES.map(c => (
            <View key={c} style={[row, styles.listRow]}>
              <BrandIcon name="x_circle" size={widthPercentage(4)} color={brandColors.iconInactive} />
              <TranslatedText style={[styles.listText, align]}>{c}</TranslatedText>
            </View>
          ))}
        </View>

        <TranslatedText style={[styles.hint, align]}>
          Enter your current password to confirm.
        </TranslatedText>
        <PasswordField label="Password" value={password} onChange={setPassword} />
        <PasswordField
          label="Confirm password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={mismatch}
        />
        {mismatch && <TranslatedText style={[styles.error, align]}>Passwords must match</TranslatedText>}

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setAgreed(a => !a)}
          style={[row, styles.agree]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
        >
          <View style={[styles.box, agreed && styles.boxOn]}>
            {agreed && <BrandIcon name="check" size={widthPercentage(3.6)} color="#FFFFFF" />}
          </View>
          <TranslatedText style={[styles.agreeText, align]}>
            I understand that my account will be deleted permanently
          </TranslatedText>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!valid}
          onPress={() => onSubmit({ password })}
          style={[styles.danger, !valid && styles.disabled]}
        >
          <TranslatedText style={styles.dangerText}>Delete my account</TranslatedText>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  rowRtl: { flexDirection: 'row-reverse' },
  rowLtr: { flexDirection: 'row' },
  // Room at the bottom for the floating tab bar.
  content: { paddingHorizontal: mainpadding, paddingTop: heightPercentage(2.5), paddingBottom: heightPercentage(14) },
  warning: {
    gap: widthPercentage(3),
    alignItems: 'flex-start',
    backgroundColor: '#FFF8F7',
    borderWidth: 1,
    borderColor: '#F3D3CF',
    borderRadius: widthPercentage(3.5),
    padding: widthPercentage(3.5),
    marginBottom: heightPercentage(1.8),
  },
  warningTitle: { color: brandColors.errorDark, fontSize: widthPercentage(3.7), fontWeight: '700' },
  warningText: {
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3.2),
    lineHeight: widthPercentage(4.9),
    marginTop: heightPercentage(0.4),
  },
  list: {
    backgroundColor: brandColors.background,
    borderRadius: widthPercentage(3),
    padding: widthPercentage(3.5),
    gap: heightPercentage(1),
    marginBottom: heightPercentage(2.4),
  },
  listRow: { alignItems: 'center', gap: widthPercentage(2.5) },
  listText: { flex: 1, color: brandColors.textSecondary, fontSize: widthPercentage(3.2) },
  hint: { color: brandColors.textPrimary, fontSize: widthPercentage(3.6), fontWeight: '700', marginBottom: heightPercentage(1.4) },
  field: { marginBottom: heightPercentage(1.8) },
  label: { color: brandColors.textPrimary, fontSize: widthPercentage(3.5), marginBottom: heightPercentage(0.8) },
  input: {
    alignItems: 'center',
    gap: widthPercentage(2),
    height: heightPercentage(6.4),
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    paddingHorizontal: widthPercentage(4),
    backgroundColor: '#FFFFFF',
  },
  inputError: { borderColor: brandColors.error, backgroundColor: '#FFF8F7' },
  inputText: {
    flex: 1,
    color: brandColors.textPrimary,
    fontSize: widthPercentage(4),
    fontFamily: Fonts.primary,
    paddingVertical: 0,
  },
  error: {
    color: brandColors.error,
    fontSize: widthPercentage(3.1),
    marginTop: -heightPercentage(1),
    marginBottom: heightPercentage(1.6),
  },
  agree: { alignItems: 'center', gap: widthPercentage(3), marginVertical: heightPercentage(1) },
  box: {
    width: widthPercentage(5.5),
    height: widthPercentage(5.5),
    borderRadius: widthPercentage(1.5),
    borderWidth: 1.5,
    borderColor: brandColors.iconInactive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: brandColors.error, borderColor: brandColors.error },
  agreeText: { flex: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.3) },
  danger: {
    marginTop: heightPercentage(2),
    height: heightPercentage(6.6),
    borderRadius: widthPercentage(3.5),
    backgroundColor: brandColors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.45 },
  dangerText: { color: '#FFFFFF', fontSize: widthPercentage(4.2), fontWeight: '700' },
});
