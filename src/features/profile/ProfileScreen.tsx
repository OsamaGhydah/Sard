import React from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';
import { TabScreen } from '@/shared/sard-ui/layout';
import { Avatar, Button, T } from '@/shared/sard-ui/components';
import Icon, { IconName } from '@/shared/sard-ui/Icon';
import { colors, radius, spacing } from '@/shared/sard-ui/theme';
import { formatDate } from '@/shared/data/catalog';
import { useRootNav } from '@/shared/data/hooks';
import { useAppDispatch, useAppSelector } from '@/shared/store/store';
import { libraryActions } from '@/shared/store/slices';
import { logout } from '@/features/auth';

const ProfileScreen = () => {
  const nav = useRootNav();
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.session.user)!;
  const prefs = useAppSelector(s => s.library.preferences);

  const signOut = () =>
    Alert.alert('Sign out?', 'Your library stays saved on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => dispatch(logout()) },
    ]);

  return (
    <TabScreen>
      <View style={styles.identity}>
        <Avatar name={user.fullName} color={user.avatarColor} size={72} />
        <T v="headlineLgMobile">{user.fullName}</T>
        <T v="bodySm" color={colors.onSurfaceVariant} style={{ textAlign: 'center' }}>
          {user.email} · {user.booksReadThisYear} books read this year
        </T>
      </View>

      {user.plan ? (
        <View style={styles.plan}>
          <View style={styles.planBadge}>
            <Icon name="sparkle" size={12} color={colors.onSecondaryContainer} />
            <T v="labelSm" color={colors.onSecondaryContainer}>
              {user.plan.name} · Active
            </T>
          </View>
          <T v="headlineMd" color={colors.onPrimary}>
            {user.plan.headline}
          </T>
          <View style={styles.rowBetween}>
            <T v="monoSm" color={colors.onPrimaryContainer}>
              Renews {formatDate(user.plan.renewsAt)} · ${user.plan.pricePerMonth}/mo
            </T>
            <Button compact variant="accent" label="Manage" onPress={() => Alert.alert('Subscription', 'Managing plans is not available in the demo.')} />
          </View>
        </View>
      ) : (
        <View style={styles.plan}>
          <T v="headlineMd" color={colors.onPrimary}>
            Try SARD Plus
          </T>
          <T v="bodyMd" color={colors.onPrimaryContainer}>
            Unlimited audiobooks and essays for $9.99 a month.
          </T>
          <Button compact variant="accent" label="See plans" style={{ alignSelf: 'flex-start' }} onPress={() => Alert.alert('SARD Plus', 'Plans are not available in the demo.')} />
        </View>
      )}

      <View style={{ gap: spacing.md }}>
        <T v="headlineMd">Preferences</T>
        <View style={styles.group}>
          <Row icon="languages" label="Language Preferences" value={prefs.languages} onPress={() => Alert.alert('Language', 'More languages are coming soon.')} />
          <Row
            icon="bell_ring"
            label="Release & Reading Reminders"
            toggle={prefs.readingReminders}
            onToggle={v => dispatch(libraryActions.setPreference({ readingReminders: v }))}
          />
          <Row
            icon="wifi"
            label="Download on Wi-Fi Only"
            toggle={prefs.wifiOnlyDownloads}
            onToggle={v => dispatch(libraryActions.setPreference({ wifiOnlyDownloads: v }))}
          />
          <Row icon="receipt" label="Purchase History" chevron onPress={() => nav.navigate('PurchaseHistory')} last />
        </View>
      </View>

      <Pressable onPress={signOut} accessibilityRole="button" style={styles.signOut}>
        <Icon name="logout" size={18} color={colors.error} />
        <T v="labelLg" color={colors.error}>
          Sign Out
        </T>
      </Pressable>
    </TabScreen>
  );
};

const Row = ({
  icon,
  label,
  value,
  toggle,
  onToggle,
  onPress,
  chevron,
  last,
}: {
  icon: IconName;
  label: string;
  value?: string;
  toggle?: boolean;
  onToggle?: (v: boolean) => void;
  onPress?: () => void;
  chevron?: boolean;
  last?: boolean;
}) => (
  <Pressable
    disabled={!onPress}
    onPress={onPress}
    accessibilityRole={onPress ? 'button' : undefined}
    style={[styles.row, !last && styles.rowBorder]}
  >
    <View style={styles.rowIcon}>
      <Icon name={icon} size={18} color={colors.primary} />
    </View>
    <View style={{ flex: 1 }}>
      <T v="titleSm">{label}</T>
      {value && (
        <T v="bodySm" color={colors.onSurfaceVariant}>
          {value}
        </T>
      )}
    </View>
    {toggle !== undefined && (
      <Switch
        value={toggle}
        onValueChange={onToggle}
        accessibilityLabel={label}
        trackColor={{ true: colors.secondary, false: colors.surfaceContainerHighest }}
        thumbColor={colors.surfaceContainerLowest}
      />
    )}
    {(chevron || value) && <Icon name="chevron_right" size={18} color={colors.onSurfaceVariant} />}
  </Pressable>
);

const styles = StyleSheet.create({
  identity: { alignItems: 'center', gap: spacing.sm },
  plan: { backgroundColor: colors.primaryContainer, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.md },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  group: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.outlineVariant,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, minHeight: 64 },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.outlineVariant },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 48,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.errorContainer,
  },
});

export default ProfileScreen;
