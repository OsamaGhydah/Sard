import React from 'react';
import { BackHandler, StyleSheet, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { CustomText } from '@/shared/ui';
import { brandColors } from '@/shared/theme/brandTokens';

const defaultSecurityIssues = ['A security issue was detected on this device.'];

// Shown instead of the app when a security check fails (rooted device,
// emulator, Frida...). Sizes are plain numbers / percentages on purpose so
// the card never overflows, whatever the screen or emulator reports.
const SecurityRestrictionScreen = ({ route }: any) => {
  const securityIssues: string[] = route?.params?.securityIssues?.length
    ? route.params.securityIssues
    : defaultSecurityIssues;

  return (
    <View style={styles.layout}>
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <BrandIcon name="alert_circle" size={34} color={brandColors.error} />
        </View>

        <CustomText style={styles.title}>Security issue detected</CustomText>
        <CustomText style={styles.description}>
          For your account safety, Chaabi Assurance cannot run while the following security issue is active:
        </CustomText>

        <View style={styles.issues}>
          {securityIssues.map(issue => (
            <View key={issue} style={styles.issueRow}>
              <BrandIcon name="x_circle" size={18} color={brandColors.error} />
              <CustomText style={styles.issueText}>{issue}</CustomText>
            </View>
          ))}
        </View>

        <TouchableOpacity activeOpacity={0.85} onPress={() => BackHandler.exitApp()} style={styles.button}>
          <CustomText style={styles.buttonText}>Exit app</CustomText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  layout: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brandColors.background,
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3E8EE',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FFF1EF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    color: brandColors.textPrimary,
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    color: brandColors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 18,
  },
  issues: {
    alignSelf: 'stretch',
    backgroundColor: '#FFF8F7',
    borderWidth: 1,
    borderColor: '#F3D3CF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
    marginBottom: 22,
  },
  issueRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  issueText: { flex: 1, flexShrink: 1, color: brandColors.errorDark, fontSize: 14, fontWeight: '600' },
  button: {
    alignSelf: 'stretch',
    height: 50,
    borderRadius: 14,
    backgroundColor: brandColors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});

export default SecurityRestrictionScreen;
