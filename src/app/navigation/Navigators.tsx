import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon, { IconName } from '@/shared/sard-ui/Icon';
import { T } from '@/shared/sard-ui/components';
import { colors, spacing } from '@/shared/sard-ui/theme';
import LoginScreen from '@/features/auth/LoginScreen';
import RegisterScreen from '@/features/auth/RegisterScreen';
import HomeScreen from '@/features/home/HomeScreen';
import ExploreScreen from '@/features/explore/ExploreScreen';
import LibraryScreen from '@/features/library/LibraryScreen';
import FavoritesScreen from '@/features/favorites/FavoritesScreen';
import ProfileScreen from '@/features/profile/ProfileScreen';
import PurchaseHistoryScreen from '@/features/profile/PurchaseHistoryScreen';
import BookDetailsScreen from '@/features/book/BookDetailsScreen';
import ReaderScreen from '@/features/reader/ReaderScreen';
import PlayerScreen from '@/features/player/PlayerScreen';
import type { AuthStackParams, RootStackParams, TabParams } from '@/shared/navigation/types';

const Auth = createNativeStackNavigator<AuthStackParams>();
const Root = createNativeStackNavigator<RootStackParams>();
const Tabs = createBottomTabNavigator<TabParams>();

export const AuthNavigator = () => (
  <Auth.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
    <Auth.Screen name="Login" component={LoginScreen} />
    <Auth.Screen name="Register" component={RegisterScreen} />
  </Auth.Navigator>
);

const TAB_META: Record<keyof TabParams, { icon: IconName; label: string }> = {
  Home: { icon: 'home', label: 'Home' },
  Explore: { icon: 'compass', label: 'Explore' },
  Library: { icon: 'library', label: 'My Library' },
  Favorites: { icon: 'heart', label: 'Favorites' },
  Profile: { icon: 'user', label: 'Profile' },
};

const TabBar = ({ state, navigation }: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const meta = TAB_META[route.name as keyof TabParams];
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={meta.label}
            onPress={() => {
              const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !e.defaultPrevented) {
                navigation.navigate(route.name, route.params);
              }
            }}
            style={styles.tab}
          >
            <View style={[styles.indicator, focused && { backgroundColor: colors.secondaryContainer }]}>
              <Icon
                name={meta.icon}
                size={22}
                filled={focused && meta.icon === 'heart'}
                color={focused ? colors.primary : colors.onSurfaceVariant}
                strokeWidth={focused ? 2.1 : 1.8}
              />
            </View>
            <T v="labelSm" color={focused ? colors.primary : colors.onSurfaceVariant} numberOfLines={1}>
              {meta.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
};

const MainTabs = () => (
  <Tabs.Navigator tabBar={p => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
    <Tabs.Screen name="Home" component={HomeScreen} />
    <Tabs.Screen name="Explore" component={ExploreScreen} />
    <Tabs.Screen name="Library" component={LibraryScreen} />
    <Tabs.Screen name="Favorites" component={FavoritesScreen} />
    <Tabs.Screen name="Profile" component={ProfileScreen} />
  </Tabs.Navigator>
);

export const MainNavigator = () => (
  <Root.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
    <Root.Screen name="Tabs" component={MainTabs} />
    <Root.Screen name="BookDetails" component={BookDetailsScreen} />
    <Root.Screen name="Reader" component={ReaderScreen} options={{ animation: 'fade_from_bottom' }} />
    <Root.Screen name="Player" component={PlayerScreen} options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
    <Root.Screen name="PurchaseHistory" component={PurchaseHistoryScreen} />
  </Root.Navigator>
);

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainerLowest,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineVariant,
    paddingTop: spacing.sm,
  },
  tab: { flex: 1, alignItems: 'center', gap: 4 },
  indicator: { paddingHorizontal: spacing.lg, paddingVertical: 4, borderRadius: 999 },
});
