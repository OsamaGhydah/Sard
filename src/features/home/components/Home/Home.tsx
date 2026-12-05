import React, { useEffect } from 'react';
import {
  StyleSheet,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import {
  BellIconWithBadge,
  CustomScrollView,
  HeaderIconButton,
  LanguageButton,
} from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { Routes, Navigators } from '@/shared/navigation/routes';
import { newProductId, ProductId } from '@/shared/config/env';
import { openSnackBar } from '@/shared/utils/helpers';
import { UseAuthNavigator } from '@/shared/store/actions/AuthActions';
import { getSteps } from '@/shared/store/actions/DynamicStepperActions';
import { getNotificationCount } from '@/shared/store/actions/NotificationActions';
import {
  CategoriesIdEnum,
  getSettingsCategoriesIdsFor,
} from '@/shared/store/actions/SettingsActions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import useRTLDirection from '@/shared/hooks/useRTL';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { mainpadding } from '@/shared/theme/globalStyles';
import { getSOACurrencies } from '@/features/policies';
import HomeGreeting from '@/features/home/components/HomeGreeting/HomeGreeting';
import HomeSection from '@/features/home/components/HomeSection/HomeSection';
import ContractsCarousel, {
  ContractAction,
} from '@/features/home/components/ContractsCarousel/ContractsCarousel';
import InstallmentBanner from '@/features/home/components/InstallmentBanner/InstallmentBanner';
import QuickServices from '@/features/home/components/QuickServices/QuickServices';
import PendingRequests from '@/features/home/components/PendingRequests/PendingRequests';
import GuestSignInCard from '@/features/home/components/GuestSignInCard/GuestSignInCard';
import FICProductCard from '@/features/home/components/FICProductCard/FICProductCard';
import {
  HomeContract,
  HomeRequest,
  HomeSetupStep,
  useHomeData,
} from '@/features/home/hooks/useHomeData';
import GuestQuoteCard from '@/features/home/components/GuestQuoteCard/GuestQuoteCard';
import AccountSetupCard from '@/features/home/components/AccountSetupCard/AccountSetupCard';
import HomeEmptyState from '@/features/home/components/HomeEmptyState/HomeEmptyState';
import { rowDir } from '@/features/home/components/homeStyles';

const Home = () => {
  const dispatch: any = useDispatch();
  const navigation: any = useNavigation();
  const Colors = useColors();
  const isRTL = useRTLDirection();

  const UserInfo = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
  );
  const UserTokens = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserTokens,
  );
  const HomeBanner: any[] = useSelector(
    (state: SystemReducerStatesType) => state.Settings.settingsBanner,
  );
  const isLoggedIn = !UserInfo?.isGuestUser;

  const { contracts, installment, requests, setupSteps } = useHomeData(isLoggedIn);

  useEffect(() => {
    dispatch(getNotificationCount());
  }, [UserInfo?.isGuestUser, UserTokens?.token]);

  useEffect(() => {
    // Still loaded: HomeScreen shows the skeleton until the banner settles.
    if (!HomeBanner?.length) {
      dispatch(getSettingsCategoriesIdsFor(CategoriesIdEnum.homeBanner));
    }
    Object.values(ProductId).forEach((pid: any) => dispatch(getSteps(pid)));
    dispatch(getSOACurrencies());
  }, []);

  // Runs `go` for logged-in users, opens login for guests.
  const requireLogin = (go: () => void) => () =>
    isLoggedIn ? go() : dispatch(UseAuthNavigator(true));

  // TODO: no endorsement / payment flow in the app yet.
  const comingSoon = () => openSnackBar('Coming soon', true);

  const onContractAction = (contract: HomeContract, action: ContractAction) => {
    const motor = contract.kind === 'motor';
    // Motor contracts open the motor claim / endorsement journeys directly.
    if (action === 'claim' && motor) navigation.navigate(Routes.NewMotorClaim);
    else if (action === 'claim') navigation.navigate(Navigators.TrackClaimsStackNavigator);
    else if (action === 'endorsement' && motor) navigation.navigate(Routes.MotorEndorsements);
    else if (action === 'certificate') navigation.navigate(Navigators.PoliciesStackNavigator);
    else comingSoon();
  };

  const onRequestPress = (r: HomeRequest) => {
    if (r.kind === 'claim') navigation.navigate(Navigators.TrackClaimsStackNavigator);
    else if (r.kind === 'quote') navigation.navigate(Navigators.QuoteRetrivalStackNavigator);
    else if (r.kind === 'endorsement') navigation.navigate(Routes.MotorEndorsements);
    else comingSoon();
  };

  // Who is looking at Home decides which sections show.
  //   guest    -> quote hero, register card
  //   new      -> logged in, no contracts yet: setup checklist, empty states
  //   customer -> contracts, installment, pending requests
  const homeMode: 'guest' | 'new' | 'customer' = !isLoggedIn
    ? 'guest'
    : contracts.length === 0
    ? 'new'
    : 'customer';

  // New quote: starts with the car product (the main one).
  const startQuote = () =>
    navigation.navigate(Routes.NewMotor, {
      headerText: 'New Motor',
      ProductId: newProductId.newMotor,
    });

  const quoteService = {
    key: 'quote',
    icon: 'calculator' as const,
    label: 'Get a quote',
    onPress: startQuote,
  };
  const soaService = {
    key: 'soa',
    icon: 'receipt' as const,
    label: 'Statement of account',
    onPress: requireLogin(() => navigation.navigate(Navigators.SOAStackNavigator)),
  };
  const helpService = {
    key: 'help',
    icon: 'help_circle' as const,
    label: homeMode === 'guest' ? 'FAQ' : 'Help',
    onPress: comingSoon,
  };

  const quickServices =
    homeMode === 'guest'
      ? [
          quoteService,
          {
            key: 'contact',
            icon: 'phone' as const,
            label: 'Contact us',
            onPress: () => navigation.navigate(Navigators.FeedbackStackNavigator),
          },
          helpService,
        ]
      : homeMode === 'new'
      ? [quoteService, soaService, helpService]
      : [
          quoteService,
          {
            key: 'endorsement',
            icon: 'endorsement' as const,
            label: 'Request endorsement',
            onPress: comingSoon,
          },
          soaService,
        ];

  const onSetupStep = (step: HomeSetupStep) => {
    if (step.key === 'personalInfo') navigation.navigate(Navigators.ProfileStackkNavigator);
    else if (step.key === 'firstQuote') startQuote();
    else comingSoon();
  };

  const products = [
    {
      name: 'Cars',
      icon: 'car' as const,
      onPress: () =>
        navigation.navigate(Routes.NewMotor, {
          headerText: 'New Motor',
          ProductId: newProductId.newMotor,
        }),
    },
    {
      name: 'Travel',
      icon: 'plane' as const,
      onPress: () =>
        navigation.navigate(Routes.NewTravel, {
          headerText: 'New Travel',
          ProductId: newProductId.newTravel,
        }),
    },
    // Not live yet: show "Coming soon".
    { name: 'Health', icon: 'stethoscope' as const, onPress: comingSoon },
    { name: 'Personal Accident', icon: 'shield_check' as const, onPress: comingSoon },
    { name: 'Multi-risk home', icon: 'home' as const, onPress: comingSoon },
    { name: 'Life insurance', icon: 'heart' as const, onPress: comingSoon },
  ];

  return (
    <CustomLayout
      background="tinted"
      leftComponent={
        <>
          <HeaderIconButton
            onPress={() => navigation.navigate(Routes.Notification)}
            accessibilityLabel="Notifications"
          >
            <BellIconWithBadge size={widthPercentage(5)} color={Colors.primary} />
          </HeaderIconButton>
          <LanguageButton />
        </>
      }
    >
      <CustomScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {homeMode === 'customer' && (
          <HomeGreeting
            fullName={UserInfo?.fullName ?? ''}
            onPress={() => navigation.navigate(Navigators.ProfileStackkNavigator)}
          />
        )}

        {homeMode === 'guest' && (
          <>
            <View style={styles.padded}>
              <GuestQuoteCard onStart={startQuote} />
            </View>
            <View style={styles.padded}>
              <GuestSignInCard onRegister={() => dispatch(UseAuthNavigator(true))} />
            </View>
          </>
        )}

        {homeMode === 'new' && setupSteps.length > 0 && (
          <View style={styles.padded}>
            <AccountSetupCard
              steps={setupSteps}
              onStepPress={onSetupStep}
              onStartQuote={startQuote}
            />
          </View>
        )}

        {homeMode === 'customer' && (
          <>
            <HomeSection
              title="My contracts"
              actionLabel="View all"
              onAction={() => navigation.navigate(Navigators.PoliciesStackNavigator)}
              fullBleed
            >
              <ContractsCarousel contracts={contracts} onAction={onContractAction} />
            </HomeSection>
            {installment && (
              <View style={styles.padded}>
                <InstallmentBanner installment={installment} onPay={comingSoon} />
              </View>
            )}
          </>
        )}

        <HomeSection
          title="Quick services"
          actionLabel="All services"
          onAction={() => navigation.navigate(Routes.Services)}
        >
          <QuickServices services={quickServices} />
        </HomeSection>

        {homeMode !== 'guest' && (
          <HomeSection
            title="Pending requests"
            actionLabel={requests.length ? 'All' : undefined}
            onAction={() => navigation.navigate(Navigators.TrackClaimsStackNavigator)}
          >
            {requests.length ? (
              <PendingRequests
                requests={requests}
                onPress={onRequestPress}
                onPay={() => navigation.navigate(Navigators.QuoteRetrivalStackNavigator)}
              />
            ) : (
              <HomeEmptyState
                title={homeMode === 'new' ? 'No contracts yet' : 'No pending requests'}
                message={
                  homeMode === 'new'
                    ? 'Choose the right insurance and your contracts will appear here.'
                    : 'Your claims, endorsements and quotes in progress will appear here.'
                }
                actionLabel="Request a quote"
                onAction={startQuote}
              />
            )}
          </HomeSection>
        )}

        <HomeSection
          title={homeMode === 'new' ? 'Choose your first insurance' : 'Our products'}
          actionLabel="View all"
          onAction={() => navigation.navigate(Routes.Services)}
        >
          <View style={[styles.productsGrid, rowDir(isRTL)]}>
            {products.map(p => (
              <FICProductCard
                key={p.name}
                productName={p.name}
                productIcon={p.icon}
                onPress={p.onPress}
              />
            ))}
          </View>
        </HomeSection>
      </CustomScrollView>

    </CustomLayout>
  );
};

const styles = StyleSheet.create({
  content: { paddingBottom: heightPercentage(4) },
  padded: { paddingHorizontal: mainpadding, marginTop: heightPercentage(2) },
  // Fixed gap (not space-between) so a short last row stays aligned.
  productsGrid: {
    flexWrap: 'wrap',
    gap: widthPercentage(2.5),
  },
});

export default Home;
