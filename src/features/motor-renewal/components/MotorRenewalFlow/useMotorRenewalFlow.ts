import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotorRenewalDetails, MotorRenewalStep, MotorRenewalSteps } from '@/features/motor-common';

type StepData = {
  /** Position shown in the step header, matching the supplied designs. */
  visibleStep: number;
  title: string;
  desc: string;
  infoDesc?: string;
};

/**
 * The designs show "Step 1/3" and "Step 3/3". No step 2 has been specified, so
 * the journey moves straight from Vehicle Information to Quotation while
 * keeping the labels from the designs.
 */
export const TOTAL_VISIBLE_STEPS = 3;

const stepsData: Record<number, StepData> = {
  [MotorRenewalSteps.VehicleInformation]: {
    visibleStep: 1,
    title: 'Vehicle Information',
    desc: '',
    infoDesc:
      'Confirm all information matches your vehicle to view insurance prices. Incorrect information may cause conflict.',
  },
  [MotorRenewalSteps.Quotation]: {
    visibleStep: 3,
    title: 'Quotation',
    desc: '',
    infoDesc:
      "This is a final premium based on details you've provided and the results of you vehicle's physical assessment results.",
  },
};

export const useMotorRenewalFlow = (policyId: number | string) => {
  const [activeStep, setActiveStep] = useState<MotorRenewalStep>(
    MotorRenewalSteps.VehicleInformation,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [stepDescriptionOverride, setStepDescriptionOverride] = useState<
    string | undefined
  >();
  const [additionalDetails, setAdditionalDetails] =
    useState<MotorRenewalDetails>(() => ({ policyId }));

  // Safety net against double taps: a step may only move once until the new
  // step has actually rendered.
  const stepLockedRef = useRef(false);

  useEffect(() => {
    setAdditionalDetails(prev =>
      prev.policyId === policyId ? prev : { ...prev, policyId },
    );
  }, [policyId]);

  const goToStep = useCallback((step: MotorRenewalStep) => {
    if (stepLockedRef.current) return;
    stepLockedRef.current = true;
    setActiveStep(step);
  }, []);

  const goNext = useCallback(() => {
    goToStep(MotorRenewalSteps.Quotation);
  }, [goToStep]);

  const goBackStep = useCallback(() => {
    goToStep(MotorRenewalSteps.VehicleInformation);
  }, [goToStep]);

  const goToSuccess = useCallback(() => {
    goToStep(MotorRenewalSteps.Success);
  }, [goToStep]);

  const goToFailure = useCallback(() => {
    goToStep(MotorRenewalSteps.Failure);
  }, [goToStep]);

  useEffect(() => {
    stepLockedRef.current = false;
    setStepDescriptionOverride(undefined);
  }, [activeStep]);

  const currentStepData = stepsData[activeStep];
  const currentStepDescription =
    stepDescriptionOverride ?? currentStepData?.desc ?? '';

  const commonStepProps = useMemo(
    () => ({
      policyId,
      additionalDetails,
      setAdditionalDetails,
      setIsLoading,
      backFunc: goBackStep,
      continueFunc: goNext,
      failedPaymentFunc: goToFailure,
      setStepDesciption: setStepDescriptionOverride,
    }),
    [additionalDetails, goBackStep, goNext, goToFailure, policyId],
  );

  return {
    activeStep,
    visibleStep: currentStepData?.visibleStep ?? 1,
    totalSteps: TOTAL_VISIBLE_STEPS,
    isLoading,
    currentStepData,
    currentStepDescription,
    commonStepProps,
    goToSuccess,
  };
};
