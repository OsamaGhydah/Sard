import React, { useMemo } from 'react';
import { View } from 'react-native';
import { CustomScrollView, Loader } from '@/shared/ui';
import StepHeader from '@/shared/ui/StepHeader/StepHeader';
import InfoBanner from '@/shared/ui/InfoBanner/InfoBanner';
import { FaildPayment } from '@/features/payment';
import VehicleInformationStep from '@/features/motor-renewal/steps/vehicle-information/VehicleInformationStep';
import RenewalQuotationStep from '@/features/motor-renewal/steps/renewal-quotation/RenewalQuotationStep';
import { RenewalSuccessStep } from '@/features/motor-common';
import { MotorRenewalSteps } from '@/features/motor-common';
import { useMotorRenewalFlow } from '@/features/motor-renewal/components/MotorRenewalFlow/useMotorRenewalFlow';
import { createStyles } from '@/features/motor-renewal/components/MotorRenewalFlow/MotorRenewalFlow.styles';

type Props = {
  policyId: number | string;
  onBackToHome: () => void;
};

// Plain in-tree overlay (same approach as the travel/medical flows). It must
// NOT be a Modal: a Modal is its own Android window, so while the payment SDK
// activity is open the loader dialog stays in front of the app and swallows the
// hardware back press, leaving the user stuck under a loader after cancelling.
function FullScreenLoader({
  loading,
  styles,
}: {
  loading: boolean;
  styles: ReturnType<typeof createStyles>;
}) {
  if (!loading) return null;
  return (
    <View style={styles.loaderOverlay}>
      <Loader loading opacity={0.5} />
    </View>
  );
}

export default function MotorRenewalFlow({ policyId, onBackToHome }: Props) {
  const styles = useMemo(() => createStyles(), []);
  const {
    activeStep,
    visibleStep,
    totalSteps,
    isLoading,
    currentStepData,
    currentStepDescription,
    commonStepProps,
    goToSuccess,
  } = useMotorRenewalFlow(policyId);

  const renderStep = () => {
    switch (activeStep) {
      case MotorRenewalSteps.VehicleInformation:
        return (
          <VehicleInformationStep
            {...commonStepProps}
            onBackToHome={onBackToHome}
          />
        );
      case MotorRenewalSteps.Quotation:
        return (
          <RenewalQuotationStep
            {...commonStepProps}
            continueFunc={goToSuccess}
          />
        );
      case MotorRenewalSteps.Success:
        return (
          <RenewalSuccessStep
            {...commonStepProps}
            onBackToHome={onBackToHome}
          />
        );
      case MotorRenewalSteps.Failure:
        return (
          <FaildPayment
            onBtnPress={onBackToHome}
            failMessage="Payment Faild"
            textButton="Back To Home"
            subFailMessage="An error occurred in the payment process, please contact your administrator."
          />
        );
      default:
        return null;
    }
  };

  // Success and failure are hidden/internal states: no step header, no step
  // count and no way back into the quotation through the stepper.
  const isTerminalState =
    activeStep === MotorRenewalSteps.Success ||
    activeStep === MotorRenewalSteps.Failure;

  if (isTerminalState) {
    return (
      <>
        {renderStep()}
        <FullScreenLoader loading={isLoading} styles={styles} />
      </>
    );
  }

  return (
    <>
      <CustomScrollView key={activeStep} style={styles.scrollView}>
        <StepHeader
          step={visibleStep}
          title={currentStepData?.title ?? ''}
          totalSteps={totalSteps}
          desc={currentStepDescription}
        />
        {currentStepData?.infoDesc && (
          <InfoBanner description={currentStepData.infoDesc} />
        )}
        {renderStep()}
      </CustomScrollView>

      <FullScreenLoader loading={isLoading} styles={styles} />
    </>
  );
}
