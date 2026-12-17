import React from 'react';
import { Alert, Pressable, ScrollView, ScrollViewProps, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Avatar, Brand, IconButton } from './components';
import { colors, spacing } from './theme';
import { useAppSelector } from '@/shared/store/store';

/** Top editorial header shared by the main tabs: brand, notifications, profile. */
export const AppHeader = () => {
  const user = useAppSelector(s => s.session.user);
  const navigation = useNavigation<any>();
  return (
    <View style={styles.header}>
      <Brand />
      <View style={styles.headerActions}>
        <IconButton
          icon="bell"
          label="Notifications"
          onPress={() => Alert.alert('Notifications', 'You are all caught up.')}
        />
        {user && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => navigation.navigate('Tabs', { screen: 'Profile' })}
          >
            <Avatar name={user.fullName} color={user.avatarColor} size={32} />
          </Pressable>
        )}
      </View>
    </View>
  );
};

/** A main tab: header plus scrolling content on the ivory ground. */
export const TabScreen = ({ children, ...rest }: ScrollViewProps & { children: React.ReactNode }) => (
  <SafeAreaView edges={['top']} style={styles.safe}>
    <AppHeader />
    <ScrollView {...rest} contentContainerStyle={[styles.content, rest.contentContainerStyle]}>
      {children}
    </ScrollView>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: {
    height: 56,
    paddingHorizontal: spacing.page,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  content: { paddingHorizontal: spacing.page, paddingTop: spacing.xl, paddingBottom: spacing.section, gap: spacing.section },
});
