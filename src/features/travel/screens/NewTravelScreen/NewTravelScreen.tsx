import React from 'react';
import { StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import JourneyHeader from '@/shared/ui/JourneyHeader';
import { brandColors } from '@/shared/theme/brandTokens';
import {
  STEP,
  TRAVEL_STEPS,
  TravelStepProps,
  useTravelJourney,
} from '@/features/travel/hooks/useTravelJourney';
import TripDetailsStep from '@/features/travel/steps/trip-details/TripDetailsStep';
import CoverageStep from '@/features/travel/steps/CoverageStep';
import PassportsStep from '@/features/travel/steps/passports/PassportsStep';
import ReviewStep from '@/features/travel/steps/ReviewStep';
import PaymentStep from '@/features/travel/steps/PaymentStep';
import SuccessStep from '@/features/travel/steps/SuccessStep';
import ResumeQuoteView from '@/features/travel/steps/ResumeQuoteView';

type Props = NativeStackScreenProps<any>;

// Step 0: "resume a quote" (route param { resume: true }).
const RESUME_STEP = 0;

// Travel insurance journey. UI only for now: runs on '@/testData'.
// The header counter / bars and the rendered step both read `step` from
// useTravelJourney, so they always move together.
export default function NewTravelScreen({ navigation, route }: Props) {
  const resume = !!(route.params as { resume?: boolean } | undefined)?.resume;
  const { step, data, update, next, back, goTo, setData, setStep } = useTravelJourney(
    resume ? { step: RESUME_STEP } : undefined,
  );

  const onBack = () => {
    if (step === RESUME_STEP || !back()) navigation.goBack();
  };

  const stepProps: TravelStepProps = { data, update, onNext: next, goTo };
  const renderStep = () => {
    switch (step) {
      case RESUME_STEP:
        return (
          <ResumeQuoteView
            onResume={q => {
              setData({ ...q.data, acceptTerms: false });
              setStep(STEP.review);
            }}
          />
        );
      case STEP.trip:
        return <TripDetailsStep {...stepProps} />;
      case STEP.coverage:
        return <CoverageStep {...stepProps} />;
      case STEP.passports:
        return <PassportsStep {...stepProps} />;
      case STEP.review:
        return <ReviewStep {...stepProps} />;
      case STEP.payment:
        return <PaymentStep {...stepProps} />;
      default:
        return <SuccessStep data={data} onDone={() => navigation.goBack()} />;
    }
  };

  return (
    <CustomLayout
      background="tinted"
      statusBarStyle="light-content"
      onBack={onBack}
      // Navy behind the status bar so the header reaches the top edge.
      screenStyle={styles.safeArea}
      screenContentStyle={styles.content}
      Header={
        <JourneyHeader
          title={step === RESUME_STEP ? 'Resume a quote' : 'Travel insurance'}
          subtitle={
            step === RESUME_STEP
              ? 'Travel insurance'
              : step === STEP.success
              ? 'Policy issued'
              : undefined
          }
          icon="plane"
          steps={[...TRAVEL_STEPS]}
          currentStep={step}
          onBack={step === STEP.success ? undefined : onBack}
        />
      }
    >
      {/* Each step owns its scroll view and sticky footer. */}
      {renderStep()}
    </CustomLayout>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: brandColors.headerNavy },
  content: { backgroundColor: brandColors.background },
});
