import React, { useMemo } from 'react';
import { View } from 'react-native';
import { CustomScrollView, Loader } from '@/shared/ui';
import StepHeader from '@/shared/ui/StepHeader/StepHeader';
import InfoBanner from '@/shared/ui/InfoBanner/InfoBanner';
import { newProductId } from '@/shared/config/env';
import { FaildPayment } from '@/features/payment';
import AssessmentRejectedModal from '@/features/motor-renewal/components/AssessmentRejectedModal/AssessmentRejectedModal';
import PolicyDetailsStep from '@/features/motor-renewal/steps/policy-details/PolicyDetailsStep';
import RenewalVehicleInfoStep from '@/features/motor-renewal/steps/renewal-vehicle-info/RenewalVehicleInfoStep';
import { QuickPricingStep as MotorQuickPricingStep } from '@/features/motor-new';
import { IDCardDetailsStep2, UploadDocumentStep } from '@/features/kyc';
import RenewalQuotationStep from '@/features/motor-renewal/steps/renewal-quotation/RenewalQuotationStep';
import { RenewalSuccessStep } from '@/features/motor-common';
import { createStyles } from '@/features/motor-renewal/components/MotorRenewalFlow/MotorRenewalFlow.styles';
import {
  MotorRenewalV2Steps,
  useMotorRenewalV2Flow,
} from '@/features/motor-renewal/components/MotorRenewalV2Flow/useMotorRenewalV2Flow';

type Props = {
  policyId: number | string;
  onBackToHome: () => void;
};

// Same in-tree overlay as MotorRenewalFlow (must not be a Modal, see there).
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

export default function MotorRenewalV2Flow({ policyId, onBackToHome }: Props) {
  const styles = useMemo(() => createStyles(), []);
  const {
    activeStep,
    totalSteps,
    isLoading,
    currentStepData,
    currentStepDescription,
    commonStepProps,
    goToStep,
    onQuotationLoaded,
    onQuickPricingContinue,
    onUploadContinue,
    kycUserData,
    setKycUserData,
    showRejectedModal,
    setShowRejectedModal,
  } = useMotorRenewalV2Flow(policyId);

  const { additionalDetails, setAdditionalDetails, setIsLoading, setStepDesciption } =
    commonStepProps;

  const renderStep = () => {
    switch (activeStep) {
      case MotorRenewalV2Steps.PolicyDetails:
        return (
          <PolicyDetailsStep
            {...commonStepProps}
            backFunc={onBackToHome}
            continueFunc={() => goToStep(MotorRenewalV2Steps.VehicleInformation)}
            onBackToHome={onBackToHome}
            onQuotationLoaded={onQuotationLoaded}
          />
        );
      case MotorRenewalV2Steps.VehicleInformation:
        return (
          <RenewalVehicleInfoStep
            additionalDetails={additionalDetails}
            setStepDesciption={setStepDesciption}
            continueFunc={() => goToStep(MotorRenewalV2Steps.QuickPricing)}
            backFunc={() => goToStep(MotorRenewalV2Steps.PolicyDetails)}
          />
        );
      case MotorRenewalV2Steps.QuickPricing:
        return (
          <MotorQuickPricingStep
            additionalDetails={additionalDetails as any}
            setAdditionalDetails={setAdditionalDetails}
            setIsLoading={setIsLoading}
            setStepDesciption={setStepDesciption}
            continueFunc={onQuickPricingContinue}
            backFunc={() => goToStep(MotorRenewalV2Steps.VehicleInformation)}
          />
        );
      case MotorRenewalV2Steps.KycForm:
        return (
          <IDCardDetailsStep2
            getDataMethod={3}
            userData={kycUserData}
            setUserData={setKycUserData}
            additionalDetails={additionalDetails}
            setAdditionalDetails={setAdditionalDetails}
            setIsLoading={setIsLoading}
            setStepDesciption={setStepDesciption}
            continueFunc={() => goToStep(MotorRenewalV2Steps.UploadDocuments)}
            backFunc={() => goToStep(MotorRenewalV2Steps.QuickPricing)}
            fromMotor
          />
        );
      case MotorRenewalV2Steps.UploadDocuments:
        return (
          <UploadDocumentStep
            additionalDetails={additionalDetails}
            setAdditionalDetails={setAdditionalDetails}
            setIsLoading={setIsLoading}
            setStepDesciption={setStepDesciption}
            ProductId={newProductId.motorRenewal}
            continueFunc={onUploadContinue}
            backFunc={() => goToStep(MotorRenewalV2Steps.KycForm)}
          />
        );
      case MotorRenewalV2Steps.Quotation:
        return (
          <RenewalQuotationStep
            {...commonStepProps}
            backFunc={() => goToStep(MotorRenewalV2Steps.UploadDocuments)}
            continueFunc={() => goToStep(MotorRenewalV2Steps.Success)}
          />
        );
      case MotorRenewalV2Steps.Success:
        return (
          <RenewalSuccessStep
            {...commonStepProps}
            backFunc={onBackToHome}
            continueFunc={onBackToHome}
            onBackToHome={onBackToHome}
          />
        );
      case MotorRenewalV2Steps.Failure:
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

  const isTerminalState =
    activeStep === MotorRenewalV2Steps.Success ||
    activeStep === MotorRenewalV2Steps.Failure;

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
          step={activeStep}
          title={currentStepData?.title ?? ''}
          totalSteps={totalSteps}
          desc={currentStepDescription}
        />
        {currentStepData?.infoDesc && (
          <InfoBanner description={currentStepData.infoDesc} />
        )}
        {renderStep()}
      </CustomScrollView>

      <AssessmentRejectedModal
        visible={showRejectedModal}
        onClose={() => setShowRejectedModal(false)}
      />
      <FullScreenLoader loading={isLoading} styles={styles} />
    </>
  );
}
