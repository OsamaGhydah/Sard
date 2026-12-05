import { Navigators } from '@/shared/navigation/routes';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Routes, Screens } from '@/app/navigation/Routes';
import { MainTabs } from '@/app/navigation/AppNavigators/TabsNavigator';
import { Colors } from '@/shared/theme/colors';
import { HomeSkeleton } from '@/features/home';

const MainStack = createNativeStackNavigator();
const LoaderStack = createNativeStackNavigator();

const DrawerStack = createNativeStackNavigator();
const WishListStack = createNativeStackNavigator();
const NotificationStack = createNativeStackNavigator();
const DashboardStack = createNativeStackNavigator();

// #NEW
const HomeStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();
const PoliciesStack = createNativeStackNavigator();
const SOAStack = createNativeStackNavigator();
const FeedbackStack = createNativeStackNavigator();
const TrackClaimsStack = createNativeStackNavigator();
const QuoteRetrivalStack = createNativeStackNavigator();
const GuestStack = createNativeStackNavigator();
const MedicalNetworkStack = createNativeStackNavigator();
// #END

type PropsType = {
  activeScreen?: string;
  navigation?: any;
  route?: any;
};

export const HomeStackkNavigator = () => {
  return (
    <HomeStack.Navigator
      initialRouteName={Routes.Home}
      screenOptions={{
        headerShown: false,
      }}
    >
      <HomeStack.Screen name={Routes.Home} component={Screens.Home} />
      <HomeStack.Screen name={Routes.Services} component={Screens.Services} />
    </HomeStack.Navigator>
  );
};

export const QuoteRetrivalStackNavigator = () => {
  return (
    <QuoteRetrivalStack.Navigator
      initialRouteName={Routes.QuoteRetrival}
      screenOptions={{
        headerShown: false,
      }}
    >
      <QuoteRetrivalStack.Screen
        name={Routes.QuoteRetrival}
        component={Screens.QuoteRetrival}
      />

      <QuoteRetrivalStack.Screen
        name={Routes.RetrievedQuotes}
        component={Screens.RetrievedQuotes}
      />
    </QuoteRetrivalStack.Navigator>
  );
};

export const ProfileStackkNavigator = () => {
  return (
    <ProfileStack.Navigator
      initialRouteName={Routes.Profile}
      screenOptions={{
        headerShown: false,
      }}
    >
      <ProfileStack.Screen name={Routes.Profile} component={Screens.Profile} />
      <ProfileStack.Screen
        name={Routes.PersonalInformation}
        component={Screens.PersonalInformation}
      />
      <ProfileStack.Screen
        name={Routes.ChangePassword}
        component={Screens.ChangePassword}
      />
      <ProfileStack.Screen
        name={Routes.DeleteAcount}
        component={Screens.DeleteAcount}
      />
      <ProfileStack.Screen
        name={Routes.SocialMedia}
        component={Screens.SocialMedia}
      />
    </ProfileStack.Navigator>
  );
};

export const MedicalNetworkStackNavigator = () => {
  return (
    <MedicalNetworkStack.Navigator
      initialRouteName={Routes.MedicalNetwork}
      screenOptions={{
        headerShown: false,
      }}
    >
      <MedicalNetworkStack.Screen
        name={Routes.MedicalNetwork}
        component={Screens.MedicalNetwork}
      />
      <MedicalNetworkStack.Screen
        name={Routes.SearchProvider}
        component={Screens.SearchProvider}
      />
    </MedicalNetworkStack.Navigator>
  );
};

export const PoliciesStackNavigator = () => {
  return (
    <PoliciesStack.Navigator
      initialRouteName={Routes.Policies}
      screenOptions={{
        headerShown: false,
      }}
    >
      <PoliciesStack.Screen
        name={Routes.Policies}
        component={Screens.Policies}
      />
      <PoliciesStack.Screen
        name={Routes.MotorRenewal}
        component={Screens.MotorRenewal}
      />
      <PoliciesStack.Screen
        name={Routes.MotorRenewalV2}
        component={Screens.MotorRenewalV2}
      />
    </PoliciesStack.Navigator>
  );
};

export const TrackClaimsStackNavigator = () => {
  return (
    <TrackClaimsStack.Navigator
      initialRouteName={Routes.TrackClaims}
      screenOptions={{
        headerShown: false,
      }}
    >
      <TrackClaimsStack.Screen
        name={Routes.TrackClaims}
        component={Screens.TrackClaims}
      />
      <TrackClaimsStack.Screen
        name={Routes.ClaimDetails}
        component={Screens.ClaimDetails}
      />
    </TrackClaimsStack.Navigator>
  );
};

export const SOAStackNavigator = () => {
  return (
    <SOAStack.Navigator
      initialRouteName={Routes.SOAFilter}
      screenOptions={{
        headerShown: false,
      }}
    >
      <SOAStack.Screen name={Routes.SOAFilter} component={Screens.SOAFilter} />
      <SOAStack.Screen
        name={Routes.SOASummary}
        component={Screens.SOASummary}
      />
      <SOAStack.Screen
        name={Routes.SOATransaction}
        component={Screens.SOATransaction}
      />
    </SOAStack.Navigator>
  );
};

const ServicesStack = createNativeStackNavigator();

// Services tab: just the services grid.
export const ServicesStackNavigator = () => {
  return (
    <ServicesStack.Navigator screenOptions={{ headerShown: false }}>
      <ServicesStack.Screen name={Routes.Services} component={Screens.Services} />
    </ServicesStack.Navigator>
  );
};

export const FeedbackStackNavigator = () => {
  return (
    <FeedbackStack.Navigator
      initialRouteName={Routes.Feedback}
      screenOptions={{
        headerShown: false,
      }}
    >
      <FeedbackStack.Screen
        name={Routes.Feedback}
        component={Screens.Feedback}
      />
    </FeedbackStack.Navigator>
  );
};

export const LoaderStackNavigator = (props: PropsType) => {
  return (
    <LoaderStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName={HomeSkeleton.name}
    >
      <LoaderStack.Screen name={HomeSkeleton.name} component={HomeSkeleton} />
    </LoaderStack.Navigator>
  );
};

export const MainStackNavigator = (props: PropsType) => {
  return (
    <MainStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: Colors.white,
        },
      }}
      initialRouteName={Navigators.MainTabs}
    >
      <MainStack.Screen name={Navigators.MainTabs} component={MainTabs} />

      <MainStack.Screen
        name={Navigators.FeedbackStackNavigator}
        component={FeedbackStackNavigator}
      />

      <MainStack.Screen
        name={Routes.Notification}
        component={Screens.Notification}
      />

      <MainStack.Screen
        name={Routes.Chatbot}
        component={Screens.Chatbot}
        options={{ animation: 'none' }}
      />

      <MainStack.Screen
        name={Navigators.SOAStackNavigator}
        component={SOAStackNavigator}
      />

      <MainStack.Screen
        name={Routes.FormBuilderScreen}
        component={Screens.FormBuilderScreen}
      />

      <MainStack.Screen name={Routes.Branches} component={Screens.Branches} />
      <MainStack.Screen
        name={Routes.FailedPaymentScreen}
        component={Screens.FailedPaymentScreen}
      />
      <MainStack.Screen
        name={Routes.OrderDetailsScreen}
        component={Screens.OrderDetailsScreen}
      />

      <MainStack.Screen name={Routes.NewKYC} component={Screens.NewKYC} />
      <MainStack.Screen name={Routes.NewTravel} component={Screens.NewTravel} />
      <MainStack.Screen name={Routes.NewClaim} component={Screens.NewClaim} />
      <MainStack.Screen name={Routes.NewMotorClaim} component={Screens.NewMotorClaim} />
      <MainStack.Screen name={Routes.MotorEndorsements} component={Screens.MotorEndorsements} />
      <MainStack.Screen name={Routes.NewMotorEndorsement} component={Screens.NewMotorEndorsement} />
      <MainStack.Screen name={Routes.MotorEndorsementDetails} component={Screens.MotorEndorsementDetails} />
      <MainStack.Screen name={Routes.NewMotor} component={Screens.NewMotor} />
      <MainStack.Screen
        name={Routes.MotorRenewal}
        component={Screens.MotorRenewal}
      />
      <MainStack.Screen
        name={Routes.MotorRenewalV2}
        component={Screens.MotorRenewalV2}
      />
      <MainStack.Screen
        name={Routes.NewMedical}
        component={Screens.NewMedical}
      />
      <MainStack.Screen
        name={Routes.NewMedicalMednet}
        component={Screens.NewMedicalMednet}
      />


      <MainStack.Screen
        name={Navigators.TrackClaimsStackNavigator}
        component={TrackClaimsStackNavigator}
      />

      <MainStack.Screen
        name={Navigators.QuoteRetrivalStackNavigator}
        component={QuoteRetrivalStackNavigator}
      />

      <MainStack.Screen
        name={Navigators.ProfileStackkNavigator}
        component={ProfileStackkNavigator}
      />

      <MainStack.Screen
        name={Navigators.MedicalNetworkStackNavigator}
        component={MedicalNetworkStackNavigator}
      />

      <MainStack.Screen
        name={Navigators.PoliciesStackNavigator}
        component={PoliciesStackNavigator}
      />
      <MainStack.Screen
        name={Navigators.HomeStackkNavigator}
        component={HomeStackkNavigator}
      />
    </MainStack.Navigator>
  );
};

export const GuestStackNavigator = (props: PropsType) => {
  return (
    <GuestStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName={Navigators.HomeStackkNavigator}
    >
      <GuestStack.Screen
        name={Routes.NewTravel}
        component={Screens.NewTravel}
      />
      <GuestStack.Screen name={Routes.NewKYC} component={Screens.NewKYC} />
      <GuestStack.Screen
        name={Navigators.FeedbackStackNavigator}
        component={FeedbackStackNavigator}
      />
      <GuestStack.Screen name={Routes.NewMotor} component={Screens.NewMotor} />
      <GuestStack.Screen
        name={Routes.NewMedical}
        component={Screens.NewMedical}
      />
      <GuestStack.Screen
        name={Routes.NewMedicalMednet}
        component={Screens.NewMedicalMednet}
      />


      <GuestStack.Screen
        name={Routes.FormBuilderScreen}
        component={Screens.FormBuilderScreen}
      />
      <MainStack.Screen
        name={Routes.Notification}
        component={Screens.Notification}
      />

      <GuestStack.Screen
        name={Routes.Chatbot}
        component={Screens.Chatbot}
        options={{ animation: 'none' }}
      />

      <GuestStack.Screen name={Routes.Branches} component={Screens.Branches} />
      <GuestStack.Screen
        name={Routes.FailedPaymentScreen}
        component={Screens.FailedPaymentScreen}
      />
      <GuestStack.Screen
        name={Routes.OrderDetailsScreen}
        component={Screens.OrderDetailsScreen}
      />

      <GuestStack.Screen
        name={Navigators.QuoteRetrivalStackNavigator}
        component={QuoteRetrivalStackNavigator}
      />

      <GuestStack.Screen
        name={Navigators.MedicalNetworkStackNavigator}
        component={MedicalNetworkStackNavigator}
      />
      <GuestStack.Screen
        name={Navigators.HomeStackkNavigator}
        component={HomeStackkNavigator}
      />
    </GuestStack.Navigator>
  );
};
