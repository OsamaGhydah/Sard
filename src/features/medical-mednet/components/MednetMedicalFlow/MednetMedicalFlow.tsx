import React, { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { CustomScrollView, Loader } from '@/shared/ui';
import StepHeader from '@/shared/ui/StepHeader/StepHeader';
import InfoBanner from '@/shared/ui/InfoBanner/InfoBanner';
import PersonalInfoStepper from '@/features/medical-mednet/steps/personal-info/PersonalInfoStepper';
import PlanDetailsStep from '@/features/medical-mednet/steps/plan-details/PlanDetailsStep';
import PolicyMembersStep from '@/features/medical-mednet/steps/policy-members/PolicyMembersStep';
import PricesAndBenefitsStep from '@/features/medical-mednet/steps/prices-and-benefits/PricesAndBenefitsStep';
import ContactInformationStep from '@/features/medical-mednet/steps/contact-information/ContactInformationStep';
import MedicalDeclarationsStep from '@/features/medical-mednet/steps/medical-declarations/MedicalDeclarationsStep';
import MedicalQuotationStep from '@/features/medical-mednet/steps/quotation/MedicalQuotationStep';
import MedicalSuccessStep from '@/features/medical-mednet/steps/success/MedicalSuccessStep';
import { useMednetMedicalFlow } from '@/features/medical-mednet/components/MednetMedicalFlow/useMednetMedicalFlow';
import { createStyles } from '@/features/medical-mednet/components/MednetMedicalFlow/MednetMedicalFlow.styles';

type Props = {
  productId?: number;
  onBackToHome: () => void;
  onActiveStepChange?: (step: number) => void;
};

// Plain in-tree overlay (same approach as the travel flow). It must NOT be a
// Modal: a Modal is its own Android window, so while the payment SDK activity
// is open the loader dialog stays in front of the app and swallows the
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

export default function MednetMedicalFlow({
  productId,
  onBackToHome,
  onActiveStepChange,
}: Props) {
  const styles = useMemo(() => createStyles(), []);
  const {
    activeStep,
    visibleStep,
    isLoading,
    currentStepData,
    currentStepDescription,
    totalSteps,
    commonStepProps,
  } = useMednetMedicalFlow();

  useEffect(() => {
    onActiveStepChange?.(activeStep);
  }, [activeStep, onActiveStepChange]);

  const renderStep = () => {
    switch (activeStep) {
      case 1:
        return <PersonalInfoStepper {...commonStepProps} />;
      case 2:
        return <PlanDetailsStep {...commonStepProps} />;
      case 3:
        return <PolicyMembersStep {...commonStepProps} />;
      case 4:
        return <PricesAndBenefitsStep {...commonStepProps} />;
      case 5:
        return <ContactInformationStep {...commonStepProps} />;
      case 6:
        return <MedicalDeclarationsStep {...commonStepProps} />;
      case 7:
        return <MedicalQuotationStep {...commonStepProps} ProductId={productId} />;
      case 8:
        return (
          <MedicalSuccessStep
            {...commonStepProps}
            onBackToHome={onBackToHome}
          />
        );
      default:
        return null;
    }
  };

  // Success (step 8) is a hidden/internal step. It should not show the step header/banner
  // and should not be wrapped in the outer scroll view (Success screen handles its own scrolling).
  if (activeStep === 8) {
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
