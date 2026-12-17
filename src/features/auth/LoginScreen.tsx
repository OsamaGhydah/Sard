import React, { useState } from 'react';
import { Pressable } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, T, TextField } from '@/shared/sard-ui/components';
import { colors } from '@/shared/sard-ui/theme';
import { useAppDispatch } from '@/shared/store/store';
import { validateEmail } from '@/shared/data/authService';
import type { AuthStackParams } from '@/shared/navigation/types';
import { login } from './authActions';
import { AuthLayout, notInDemo } from './AuthLayout';

const LoginScreen = ({ navigation }: NativeStackScreenProps<AuthStackParams, 'Login'>) => {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const next = {
      email: validateEmail(email),
      password: password ? undefined : 'Enter your password.',
    };
    setErrors(next);
    if (next.email || next.password) {
      return;
    }
    setBusy(true);
    try {
      await dispatch(login(email, password));
    } catch (e: any) {
      setErrors({ form: e?.message ?? 'Something went wrong. Please try again.' });
      setPassword('');
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Continue your reading journey."
      socialVerb="in"
      footer={
        <>
          <T color={colors.onSurfaceVariant}>Don't have an account?</T>
          <Pressable onPress={() => navigation.replace('Register')} hitSlop={8} accessibilityRole="link">
            <T v="labelLg" color={colors.secondary}>
              Create Account
            </T>
          </Pressable>
        </>
      }
    >
      <TextField
        label="Email"
        icon="mail"
        value={email}
        onChangeText={setEmail}
        placeholder="layla@sard.library"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        error={errors.email}
      />
      <TextField
        label="Password"
        icon="lock"
        secure
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={submit}
        error={errors.password}
        trailing={
          <Pressable onPress={() => notInDemo('Password reset')} hitSlop={8} accessibilityRole="link">
            <T v="labelSm" color={colors.secondary}>
              Forgot Password?
            </T>
          </Pressable>
        }
      />
      {!!errors.form && (
        <T v="bodySm" color={colors.error} accessibilityLiveRegion="polite">
          {errors.form}
        </T>
      )}
      <Button label="Login" onPress={submit} loading={busy} />
    </AuthLayout>
  );
};

export default LoginScreen;
