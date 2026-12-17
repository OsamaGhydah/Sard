import React from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { Button, T } from '@/shared/sard-ui/components';
import Icon from '@/shared/sard-ui/Icon';
import { colors, radius, spacing } from '@/shared/sard-ui/theme';

/** Shown instead of the app when a device security check fails. */
const SecurityScreen = ({ issues }: { issues?: string[] }) => (
  <View style={styles.layout}>
    <View style={styles.card}>
      <View style={styles.icon}>
        <Icon name="shield" size={32} color={colors.error} />
      </View>
      <T v="headlineMd" style={styles.center}>
        Unable to continue
      </T>
      <T v="bodyMd" color={colors.onSurfaceVariant} style={styles.center}>
        To keep your account safe, SARD cannot run on this device.
      </T>
      {issues?.map(i => (
        <T key={i} v="labelMd" color={colors.error}>
          · {i}
        </T>
      ))}
      {Platform.OS === 'android' && <Button label="Exit app" onPress={() => BackHandler.exitApp()} style={{ alignSelf: 'stretch' }} />}
    </View>
  </View>
);

const styles = StyleSheet.create({
  layout: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, padding: spacing.page },
  card: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.outlineVariant,
  },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.errorContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { textAlign: 'center' },
});

export default SecurityScreen;
