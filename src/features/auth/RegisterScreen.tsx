import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, T, TextField } from '@/shared/sard-ui/components';
import Icon from '@/shared/sard-ui/Icon';
import { colors, radius, spacing } from '@/shared/sard-ui/theme';
import { useAppDispatch } from '@/shared/store/store';
import { validateEmail, validatePassword } from '@/shared/data/authService';
import type { AuthStackParams } from '@/shared/navigation/types';
import { register } from './authActions';
import { AuthLayout, notInDemo } from './AuthLayout';

type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm' | 'terms' | 'form', string>>;

const RegisterScreen = ({ navigation }: NativeStackScreenProps<AuthStackParams, 'Register'>) => {
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const next: Errors = {
      name: name.trim().length < 2 ? 'Enter your full name.' : undefined,
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: confirm !== password ? 'Passwords do not match.' : undefined,
      terms: agreed ? undefined : 'Please accept the terms to continue.',
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) {
      return;
    }
    setBusy(true);
    try {
      await dispatch(register(name, email, password));
    } catch (e: any) {
      setErrors({ form: e?.message ?? 'Something went wrong. Please try again.' });
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create Your Account"
      subtitle="Start your journey through stories."
      socialVerb="up"
      footer={
        <>
          <T color={colors.onSurfaceVariant}>Already have an account?</T>
          <Pressable onPress={() => navigation.replace('Login')} hitSlop={8} accessibilityRole="link">
            <T v="labelLg" color={colors.secondary}>
              Login
            </T>
          </Pressable>
        </>
      }
    >
      <TextField label="Full Name" icon="user" value={name} onChangeText={setName} placeholder="Layla Mansour" autoComplete="name" error={errors.name} />
      <TextField
        label="Email"
        icon="mail"
        value={email}
        onChangeText={setEmail}
        placeholder="layla@sard.library"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        error={errors.email}
      />
      <TextField
        label="Password"
        icon="lock"
        secure
        value={password}
        onChangeText={setPassword}
        placeholder="At least 8 characters"
        autoComplete="new-password"
        textContentType="newPassword"
        error={errors.password}
      />
      <TextField
        label="Confirm Password"
        icon="lock"
        secure
        value={confirm}
        onChangeText={setConfirm}
        placeholder="Re-enter your password"
        autoComplete="new-password"
        error={errors.confirm}
      />

      <Pressable
        style={styles.terms}
        onPress={() => setAgreed(a => !a)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: agreed }}
      >
        <View style={[styles.box, agreed && styles.boxOn]}>
          {agreed && <Icon name="check_circle" size={14} color={colors.onSecondary} strokeWidth={2.4} />}
        </View>
        <T v="bodySm" color={colors.onSurfaceVariant} style={{ flex: 1 }}>
          I agree to SARD's{' '}
          <T v="bodySm" color={colors.secondary} onPress={() => notInDemo('Terms & Conditions')}>
            Terms & Conditions
          </T>{' '}
          and{' '}
          <T v="bodySm" color={colors.secondary} onPress={() => notInDemo('Privacy Policy')}>
            Privacy Policy
          </T>
          .
        </T>
      </Pressable>
      {!!errors.terms && (
        <T v="bodySm" color={colors.error}>
          {errors.terms}
        </T>
      )}
      {!!errors.form && (
        <T v="bodySm" color={colors.error}>
          {errors.form}
        </T>
      )}
      <Button label="Create Account" onPress={submit} loading={busy} />
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
  terms: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  box: {
    width: 20,
    height: 20,
    borderRadius: radius.sm - 2,
    borderWidth: 1.5,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  boxOn: { backgroundColor: colors.secondary, borderColor: colors.secondary },
});

export default RegisterScreen;
