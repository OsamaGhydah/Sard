import React from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Brand, Button, T } from '@/shared/sard-ui/components';
import { colors, spacing } from '@/shared/sard-ui/theme';

export const notInDemo = (what: string) =>
  Alert.alert(what, 'This is not available in the demo yet. Use an email and password to continue.');

export const AuthLayout = ({
  title,
  subtitle,
  children,
  socialVerb,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  socialVerb: 'in' | 'up';
  footer: React.ReactNode;
}) => (
  <SafeAreaView style={styles.safe}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Brand size="lg" />
          <T v="headlineLgMobile" style={styles.center}>
            {title}
          </T>
          <T v="bodyMd" color={colors.onSurfaceVariant} style={styles.center}>
            {subtitle}
          </T>
        </View>

        <View style={{ gap: spacing.lg }}>{children}</View>

        <View style={styles.divider}>
          <View style={styles.line} />
          <T v="labelSm" color={colors.onSurfaceVariant}>
            Or sign {socialVerb} with
          </T>
          <View style={styles.line} />
        </View>
        <View style={{ gap: spacing.md }}>
          <Button
            variant="outline"
            icon="globe"
            label={`Google Sign ${socialVerb === 'in' ? 'In' : 'Up'}`}
            onPress={() => notInDemo('Google sign-in')}
          />
          <Button
            variant="outline"
            icon="phone"
            label={`Apple Sign ${socialVerb === 'in' ? 'In' : 'Up'}`}
            onPress={() => notInDemo('Apple sign-in')}
          />
        </View>

        <View style={styles.footer}>{footer}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { flexGrow: 1, paddingHorizontal: spacing.page, paddingVertical: spacing.xl, gap: spacing.xl },
  header: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.lg },
  center: { textAlign: 'center' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  line: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.outlineVariant },
  footer: { marginTop: 'auto', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 },
});
