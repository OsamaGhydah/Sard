import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MedicalQuotation } from '@/features/medical-mednet/types';

type StepData = {
  title: string;
  desc: string;
  infoDesc?: string;
};

// Visible steps end at Quotation (7). Success redirect is an internal hidden step (8).
const TOTAL_VISIBLE_STEPS = 7;
const TOTAL_INTERNAL_STEPS = 8;

const stepsData: StepData[] = [
  {
    title: 'Personal Information',
    desc: 'Please select your preferred method to enter your personal information.',
  },
  {
    title: 'Plan Details',
    desc: 'Fill in your plan details to start your issuance journey.',
  },
  {
    title: 'Policy Members',
    desc: 'You can now review and add members to your policy.',
  },
  {
    title: 'Prices and Benefits',
    desc: 'Review your personal and plan details.',
  },
  {
    title: 'Contact Information',
    desc: 'Enter your details to receive your insurance quote and OTP verification',
  },
  {
    title: 'Medical Declarations',
    desc: 'Answer the following questions to proceed.',
    infoDesc:
      'This Policy Includes Covid-19 coverage. Any claim arising out of uploading incorrect documents will be rejected.',
  },
  { title: 'Quotation', desc: '' },
];

export const useMednetMedicalFlow = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [stepDescriptionOverride, setStepDescriptionOverride] = useState<
    string | undefined
  >();
  const [additionalDetails, setAdditionalDetails] = useState<MedicalQuotation>(
    {} as MedicalQuotation,
  );

  // Safety net against double taps: a step may only move once until the new
  // step has actually rendered, so two continue presses can never skip a step
  // (and its API calls) altogether.
  const stepLockedRef = useRef(false);

  const goNext = useCallback(() => {
    if (stepLockedRef.current) return;
    stepLockedRef.current = true;
    setActiveStep(prev => (prev < TOTAL_INTERNAL_STEPS ? prev + 1 : prev));
  }, []);

  const goBackStep = useCallback(() => {
    if (stepLockedRef.current) return;
    stepLockedRef.current = true;
    setActiveStep(prev => (prev >= 2 ? prev - 1 : prev));
  }, []);

  useEffect(() => {
    stepLockedRef.current = false;
    setStepDescriptionOverride(undefined);
  }, [activeStep]);

  const visibleStep = Math.min(activeStep, TOTAL_VISIBLE_STEPS);
  const currentStepData = stepsData[visibleStep - 1];
  const currentStepDescription =
    stepDescriptionOverride ?? currentStepData?.desc ?? '';

  const commonStepProps = useMemo(
    () => ({
      additionalDetails,
      setAdditionalDetails,
      setIsLoading,
      backFunc: goBackStep,
      continueFunc: goNext,
      setStepDesciption: setStepDescriptionOverride,
    }),
    [additionalDetails, goBackStep, goNext],
  );

  return {
    activeStep,
    visibleStep,
    isLoading,
    currentStepData,
    currentStepDescription,
    totalSteps: TOTAL_VISIBLE_STEPS,
    commonStepProps,
  };
};
