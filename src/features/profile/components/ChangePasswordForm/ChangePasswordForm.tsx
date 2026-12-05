import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import Fonts from '@/shared/theme/typography';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { usePasswordPolicy } from '@/features/auth';
import { ChangePasswordFormPropsType } from '@/features/profile/components/ChangePasswordForm/ChangePasswordForm.types';

const BORDER = '#E3E8EE';

type Rule = { label: string; test: (v: string) => boolean };

// Policy validations (yup-style, from usePasswordPolicy) -> readable rules
// shown as a live checklist under the new password.
const toRules = (validations: any[]): Rule[] =>
  validations.map(v => {
    if (v.type === 'min') {
      const n = Number(v.params?.[0]) || 6;
      return { label: `At least ${n} characters`, test: (s: string) => s.length >= n };
    }
    const pattern = String(v.params?.[0] ?? '');
    const re = new RegExp(pattern);
    const label = pattern.includes('a-z')
      ? 'One lowercase letter'
      : pattern.includes('A-Z')
      ? 'One uppercase letter'
      : 'One special character (!@#$%^&*)';
    return { label, test: (s: string) => re.test(s) };
  });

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

// Change password (new style). Same submit contract as before:
// onSubmit({ oldPassword, password, confirmPassword }, isValid).
export function ChangePasswordForm(props: ChangePasswordFormPropsType) {
  const isRTL = useRTLDirection();
  const row = isRTL ? styles.rowRtl : styles.rowLtr;
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  const { validations } = usePasswordPolicy();
  const rules = useMemo(() => toRules(validations), [validations]);

  const [oldPassword, setOldPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const rulesOk = rules.every(r => r.test(password));
  const mismatch = confirmPassword.length > 0 && confirmPassword !== password;
  const sameAsOld = password.length > 0 && password === oldPassword;
  const valid = !!oldPassword && !!password && rulesOk && !mismatch && !sameAsOld && !!confirmPassword;

  return (
    <View style={styles.flex}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[row, styles.note]}>
          <BrandIcon name="shield_check" size={widthPercentage(5)} color={brandColors.brandBlue} />
          <TranslatedText style={[styles.noteText, align]}>
            Enter your current password, then choose a new one. You stay signed in on this device.
          </TranslatedText>
        </View>

        <PasswordField label="Current password" value={oldPassword} onChange={setOldPassword} />
        <PasswordField label="New password" value={password} onChange={setPassword} error={sameAsOld} />

        {rules.length > 0 && (
          <View style={styles.rules}>
            {rules.map(r => {
              const ok = r.test(password);
              return (
                <View key={r.label} style={[row, styles.rule]}>
                  <BrandIcon
                    name={ok ? 'check_circle' : 'circle'}
                    size={widthPercentage(4)}
                    color={ok ? brandColors.success : brandColors.iconInactive}
                  />
                  <TranslatedText style={[styles.ruleText, ok && styles.ruleOk]}>{r.label}</TranslatedText>
                </View>
              );
            })}
          </View>
        )}
        {sameAsOld && (
          <TranslatedText style={[styles.error, align]}>
            The new password must be different from the current one.
          </TranslatedText>
        )}

        <PasswordField
          label="Confirm new password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={mismatch}
        />
        {mismatch && <TranslatedText style={[styles.error, align]}>Passwords must match</TranslatedText>}

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!valid}
          onPress={() => props.onSubmit({ oldPassword, password, confirmPassword }, true)}
          style={[styles.save, !valid && styles.saveDisabled]}
        >
          <TranslatedText style={styles.saveText}>Save new password</TranslatedText>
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
  note: {
    gap: widthPercentage(2.5),
    alignItems: 'center',
    backgroundColor: '#F2F7FC',
    borderWidth: 1,
    borderColor: '#DCE8F4',
    borderRadius: widthPercentage(3.5),
    padding: widthPercentage(3.5),
    marginBottom: heightPercentage(2.2),
  },
  noteText: { flex: 1, color: brandColors.textSecondary, fontSize: widthPercentage(3.2), lineHeight: widthPercentage(4.9) },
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
  rules: {
    backgroundColor: brandColors.background,
    borderRadius: widthPercentage(3),
    padding: widthPercentage(3),
    gap: heightPercentage(0.7),
    marginTop: -heightPercentage(0.6),
    marginBottom: heightPercentage(1.8),
  },
  rule: { alignItems: 'center', gap: widthPercentage(2) },
  ruleText: { color: brandColors.textSecondary, fontSize: widthPercentage(3.1) },
  ruleOk: { color: brandColors.successDark },
  error: {
    color: brandColors.error,
    fontSize: widthPercentage(3.1),
    marginTop: -heightPercentage(1),
    marginBottom: heightPercentage(1.6),
  },
  save: {
    marginTop: heightPercentage(1.5),
    height: heightPercentage(6.6),
    borderRadius: widthPercentage(3.5),
    backgroundColor: brandColors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveDisabled: { opacity: 0.45 },
  saveText: { color: '#FFFFFF', fontSize: widthPercentage(4.2), fontWeight: '700' },
});
