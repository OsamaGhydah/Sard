// Motor issuance journey (Figma "Motor · Issuance journey", A1 → A11).
// Replaces the old motor-new flow on the NewMotor route.
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import JourneyHeader from '@/shared/ui/JourneyHeader';
import { brandColors } from '@/shared/theme/brandTokens';
import { Navigators } from '@/shared/navigation/routes';
import { useIssuanceStyles } from '../components/IssuanceUI';
import { STAGES, useMotorIssuance } from '../hooks/useMotorIssuance';
import VehicleSearchStep from '../steps/VehicleSearchStep';
import VehicleReviewStep from '../steps/VehicleReviewStep';
import PlanStep from '../steps/PlanStep';
import GuaranteesStep from '../steps/GuaranteesStep';
import VehiclePhotosStep from '../steps/VehiclePhotosStep';
import UnderwritingStep from '../steps/UnderwritingStep';
import PaymentStep from '../steps/PaymentStep';
import IssuedStep from '../steps/IssuedStep';

type Props = NativeStackScreenProps<any>;

export default function MotorIssuanceScreen({ navigation }: Props) {
  const issuance = useMotorIssuance();
  const { styles } = useIssuanceStyles();
  const { screen } = issuance.state;

  const exit = () => navigation.goBack();
  const onBack = () => {
    if (!issuance.back()) exit();
  };

  const render = () => {
    switch (screen) {
      case 'search':
        return <VehicleSearchStep issuance={issuance} onExit={exit} />;
      case 'review':
        return <VehicleReviewStep issuance={issuance} />;
      case 'plan':
        return <PlanStep issuance={issuance} />;
      case 'guarantees':
        return <GuaranteesStep issuance={issuance} />;
      case 'photos':
        return <VehiclePhotosStep issuance={issuance} />;
      case 'underwriting':
        return <UnderwritingStep issuance={issuance} onExit={exit} />;
      case 'payment':
        return <PaymentStep issuance={issuance} onExit={exit} />;
      case 'issued':
        return (
          <IssuedStep
            issuance={issuance}
            onHome={exit}
            onViewPolicies={() => navigation.replace(Navigators.PoliciesStackNavigator)}
          />
        );
    }
  };

  const issued = screen === 'issued';

  // Same header as the travel journey: navy + lace, "Step x of 5 · name", bars.
  return (
    <CustomLayout
      background="tinted"
      statusBarStyle="light-content"
      onBack={issued ? exit : onBack}
      screenStyle={layoutStyles.safeArea}
      screenContentStyle={layoutStyles.content}
      Header={
        <JourneyHeader
          title="Motor insurance"
          subtitle={issued ? 'Policy issued' : undefined}
          icon="car"
          steps={STAGES}
          currentStep={issued ? STAGES.length + 1 : issuance.stage}
          onBack={issued ? undefined : onBack}
        />
      }
    >
      <View style={styles.page}>{render()}</View>
    </CustomLayout>
  );
}

const layoutStyles = StyleSheet.create({
  safeArea: { backgroundColor: brandColors.headerNavy },
  content: { backgroundColor: brandColors.background },
});
