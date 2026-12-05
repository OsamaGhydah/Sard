import React from 'react';

import { Routes } from '@/shared/navigation/routes';

export { Routes };

export const Screens: Record<
  keyof typeof Routes,
  React.LazyExoticComponent<React.ComponentType<any>>
> = {
  NewMedical: require('@/features/medical').NewMedicalScreen,
  NewMedicalMednet:
    require('@/features/medical-mednet').NewMedicalMednetScreen,

  NewTravel: require('@/features/travel').NewTravelScreen,
  // New issuance journey (Figma A1–A11). Old flow: '@/features/motor-new'.
  NewMotor: require('@/features/motor-issuance').MotorIssuanceScreen,
  MotorRenewal: require('@/features/motor-renewal').MotorRenewalScreen,
  MotorRenewalV2: require('@/features/motor-renewal').MotorRenewalV2Screen,
  NewKYC: require('@/features/kyc').NewKYCScreen,

  Feedback: require('@/features/contact-us').FeedbackScreen,

  RetrievedQuotes: require('@/features/quotes').RetrievedQuotesScreen,

  QuoteRetrival: require('@/features/quotes').QuoteRetrievalScreen,

  ClaimDetails: require('@/features/claims').ClaimDetailsScreen,
  NewClaim: require('@/features/claims').NewClaimScreen,
  NewMotorClaim: require('@/features/motor-claim').NewMotorClaimScreen,
  MotorEndorsements: require('@/features/motor-endorsement').MyEndorsementsScreen,
  NewMotorEndorsement: require('@/features/motor-endorsement').NewEndorsementScreen,
  MotorEndorsementDetails: require('@/features/motor-endorsement').EndorsementDetailsScreen,

  TrackClaims: require('@/features/claims').TrackClaimsScreen,

  FormBuilderScreen: require('@/features/dynamic-forms').FormBuilderScreen,

  SOATransaction: require('@/features/policies').SOATransactionScreen,

  SOASummary: require('@/features/policies').SOASummaryScreen,

  SOAFilter: require('@/features/policies').SOAFilterScreen,

  Policies: require('@/features/policies').PoliciesScreen,


  Chat: require('@/features/chat').ChatScreen,

  EventRegisteration: require('@/features/events').EventRegistrationScreen,

  EventDetails: require('@/features/events').EventDetailsScreen,

  Dashboard: require('@/features/events').EventDetailsScreen,

  Home: require('@/features/home').HomeScreen,
  Services: require('@/features/home').ServicesScreen,

  Profile: require('@/features/profile').ProfileScreen,

  Notification: require('@/features/notifications').NotificationScreen,

  Login: require('@/features/auth').LoginScreen,
  Register: require('@/features/auth').RegisterScreen,
  ForgotPassword: require('@/features/auth').ForgotPasswordScreen,
  FailedPaymentScreen: require('@/features/payment').FailedPaymentScreen,
  OrderDetailsScreen:
    require('@/features/payment').OrderDetailsScreen,
  PersonalInformation:
    require('@/features/profile').PersonalInformationScreen,

  MedicalNetwork: require('@/features/medical-network').MedicalNetworkScreen,
  SearchProvider: require('@/features/medical-network').SearchProviderScreen,

  ChangePassword: require('@/features/profile').ChangePasswordScreen,
  DeleteAcount: require('@/features/profile').DeleteAccountScreen,
  Branches: require('@/features/branches').BranchesScreen,
  SocialMedia: require('@/features/profile').SocialMediaScreen,
  Chatbot: require('@/features/chat').ChatbotScreen,
};
