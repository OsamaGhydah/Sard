// New motor claim (Figma "Motor · Claims", mobile): C1 incident → C2 parties
// and liability → C3 review → submitted. Same header as the other journeys.
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import JourneyHeader from '@/shared/ui/JourneyHeader';
import { brandColors } from '@/shared/theme/brandTokens';
import { Navigators, Routes } from '@/shared/navigation/routes';
import type { Claim } from '@/features/claims';
import { CLAIM_STEPS, useMotorClaim } from '../hooks/useMotorClaim';
import IncidentStep from '../steps/IncidentStep';
import PartiesStep from '../steps/PartiesStep';
import ReviewStep from '../steps/ReviewStep';
import SubmittedStep from '../steps/SubmittedStep';

type Props = NativeStackScreenProps<any>;

export default function NewMotorClaimScreen({ navigation }: Props) {
  const claim = useMotorClaim();
  const [submitted, setSubmitted] = useState<Claim>();
  const done = claim.screen === 'submitted';

  const exit = () => navigation.goBack();
  const onBack = () => {
    if (done || !claim.back()) exit();
  };

  const render = () => {
    switch (claim.screen) {
      case 'incident':
        return <IncidentStep claim={claim} />;
      case 'parties':
        return <PartiesStep claim={claim} />;
      case 'review':
        return (
          <ReviewStep
            claim={claim}
            onSubmitted={c => {
              setSubmitted(c);
              claim.setScreen('submitted');
            }}
          />
        );
      case 'submitted':
        return (
          <SubmittedStep
            claim={submitted!}
            // Claim details live inside the claims stack.
            onOpenClaim={() =>
              navigation.replace(Navigators.TrackClaimsStackNavigator, {
                screen: Routes.ClaimDetails,
                params: { claimNo: submitted!.claimNo },
              })
            }
            onHome={exit}
          />
        );
    }
  };

  return (
    <CustomLayout
      background="tinted"
      statusBarStyle="light-content"
      onBack={onBack}
      screenStyle={styles.safeArea}
      screenContentStyle={styles.content}
      Header={
        <JourneyHeader
          title="New claim"
          subtitle={done ? 'Claim submitted' : undefined}
          icon="accident"
          steps={CLAIM_STEPS}
          currentStep={claim.stepIndex}
          onBack={done ? undefined : onBack}
        />
      }
    >
      <View style={styles.page}>{render()}</View>
    </CustomLayout>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: brandColors.headerNavy },
  content: { backgroundColor: brandColors.background },
  page: { flex: 1, backgroundColor: brandColors.background },
});
