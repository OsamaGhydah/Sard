import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Navigators } from '@/shared/navigation/routes';
import {
  HomeStackkNavigator,
  PoliciesStackNavigator,
  ProfileStackkNavigator,
  TrackClaimsStackNavigator,
} from '@/app/navigation/AppNavigators/StackNavigator';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding, smallTextSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import useRTLDirection from '@/shared/hooks/useRTL';

const Tabs = createBottomTabNavigator();

const TAB_META: Record<string, { icon: BrandIconName; label: string }> = {
  [Navigators.HomeStackkNavigator]: { icon: 'home', label: 'Home' },
  [Navigators.PoliciesTab]: { icon: 'shield', label: 'Policies' },
  [Navigators.ClaimsTab]: { icon: 'file_text', label: 'Claims' },
  [Navigators.ProfileStackkNavigator]: { icon: 'user_circle', label: 'Profile' },
};

// Floating navy pill: the active tab is a white pill with icon + label,
// the others are icons only.
const FloatingTabBar = ({ state, navigation }: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();
  const isRTL = useRTLDirection();

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, heightPercentage(1.5)) },
      ]}
    >
      <View style={[styles.bar, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const meta = TAB_META[route.name];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={[styles.tab, focused && styles.tabActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={meta.label}
            >
              <BrandIcon
                name={meta.icon}
                size={22}
                color={focused ? brandColors.navBackground : brandColors.navInactive}
              />
              {focused && (
                <TranslatedText style={styles.label} numberOfLines={1}>
                  {meta.label}
                </TranslatedText>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export const MainTabs = () => (
  <Tabs.Navigator
    initialRouteName={Navigators.HomeStackkNavigator}
    tabBar={props => <FloatingTabBar {...props} />}
    screenOptions={{ headerShown: false, tabBarHideOnKeyboard: true }}
  >
    <Tabs.Screen name={Navigators.HomeStackkNavigator} component={HomeStackkNavigator} />
    <Tabs.Screen name={Navigators.PoliciesTab} component={PoliciesStackNavigator} />
    <Tabs.Screen name={Navigators.ClaimsTab} component={TrackClaimsStackNavigator} />
    <Tabs.Screen name={Navigators.ProfileStackkNavigator} component={ProfileStackkNavigator} />
  </Tabs.Navigator>
);

const TAB_HEIGHT = heightPercentage(6.5);

const styles = StyleSheet.create({
  // Same tint as the app screens, so the pill floats on one colour.
  wrapper: {
    backgroundColor: brandColors.background,
    paddingHorizontal: mainpadding,
    paddingTop: heightPercentage(1),
  },
  bar: {
    height: TAB_HEIGHT + widthPercentage(2.4),
    alignItems: 'center',
    gap: widthPercentage(1),
    paddingHorizontal: widthPercentage(1.2),
    borderRadius: 100,
    backgroundColor: brandColors.navBackground,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  // Fixed shares of the bar width (not content width), so a long active label
  // can never push the pill past the bar's edge.
  tab: {
    flex: 1,
    height: TAB_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: widthPercentage(1.5),
    borderRadius: 100,
  },
  tabActive: {
    flex: 2.6,
    backgroundColor: brandColors.navActive,
    paddingHorizontal: widthPercentage(3),
  },
  label: {
    flexShrink: 1,
    fontSize: smallTextSize * 0.95,
    fontWeight: 'bold',
    color: brandColors.navBackground,
  },
});
