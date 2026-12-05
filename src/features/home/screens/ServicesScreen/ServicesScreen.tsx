import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { CustomScrollView } from '@/shared/ui';
import { mainpadding } from '@/shared/theme/globalStyles';
import { Navigators } from '@/shared/navigation/routes';
import { openSnackBar } from '@/shared/utils/helpers';
import { UseAuthNavigator } from '@/shared/store/actions/AuthActions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import useRTLDirection from '@/shared/hooks/useRTL';
import { heightPercentage } from '@/shared/utils/dimensions';
import FICServiceCard, { SERVICE_COLUMNS, SERVICE_GAP } from '@/features/home/components/FICServiceCard/FICServiceCard';
import { rowDir } from '@/features/home/components/homeStyles';

// All services (the grid that used to be on Home). Reached from the
// "grid" tab and from "All services" on Home.

// Page body inside CustomLayout: side padding, grows to fill the screen.
const scrollContent = { flexGrow: 1, paddingHorizontal: mainpadding };
const ServicesScreen = ({ navigation }: any) => {
  const dispatch: any = useDispatch();
  const isRTL = useRTLDirection();
  const isLoggedIn = !useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo?.isGuestUser,
  );

  const requireLogin = (go: () => void) => () =>
    isLoggedIn ? go() : dispatch(UseAuthNavigator(true));

  const comingSoon = () => openSnackBar('Coming soon', true);

  const services: { icon: BrandIconName; name: string; onPress: () => void }[] = [
    {
      icon: 'file_text',
      name: 'Claims',
      onPress: requireLogin(() =>
        navigation.navigate(Navigators.TrackClaimsStackNavigator),
      ),
    },
    {
      icon: 'shield_check',
      name: 'Policies',
      onPress: requireLogin(() =>
        navigation.navigate(Navigators.PoliciesStackNavigator),
      ),
    },
    {
      icon: 'receipt',
      name: 'Statement of Account',
      onPress: requireLogin(() =>
        navigation.navigate(Navigators.SOAStackNavigator),
      ),
    },
    {
      icon: 'stethoscope',
      name: 'Medical Network',
      onPress: comingSoon,
    },
    {
      icon: 'search',
      name: 'Quote Retrieval',
      onPress: () =>
        navigation.navigate(Navigators.QuoteRetrivalStackNavigator),
    },
    {
      icon: 'calculator',
      name: 'Insurances Prices',
      onPress: comingSoon,
    },
    {
      icon: 'receipt',
      name: 'Feedback',
      onPress: () => navigation.navigate(Navigators.FeedbackStackNavigator),
    },
  ];

  return (
    <CustomLayout headerText="Services" background="tinted">
      <CustomScrollView contentContainerStyle={scrollContent}>
        <View style={styles.grid}>
          {Array.from({ length: Math.ceil(services.length / SERVICE_COLUMNS) }, (_, r) => {
            const rowItems = services.slice(r * SERVICE_COLUMNS, (r + 1) * SERVICE_COLUMNS);
            return (
              <View key={r} style={[styles.row, rowDir(isRTL)]}>
                {rowItems.map(s => (
                  <FICServiceCard
                    key={s.name}
                    servicIcon={s.icon}
                    servicName={s.name}
                    onPress={s.onPress}
                  />
                ))}
                {/* Fillers keep a short last row aligned to the columns. */}
                {Array.from({ length: SERVICE_COLUMNS - rowItems.length }, (_, i) => (
                  <View key={`f${i}`} style={styles.filler} />
                ))}
              </View>
            );
          })}
        </View>
      </CustomScrollView>
    </CustomLayout>
  );
};

const styles = StyleSheet.create({
  grid: {
    gap: SERVICE_GAP,
    paddingTop: heightPercentage(2),
    paddingBottom: heightPercentage(14),
  },
  row: { gap: SERVICE_GAP, alignItems: 'stretch' },
  filler: { flex: 1 },
});

export default ServicesScreen;
