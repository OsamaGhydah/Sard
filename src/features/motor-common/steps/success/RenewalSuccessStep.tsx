import React from 'react';
import { MotorRenewalStepProps } from '@/features/motor-common/types';
import MotorSuccessPayment from '@/features/motor-common/steps/success/components/MotorSuccessPayment/MotorSuccessPayment';

type Props = MotorRenewalStepProps & {
  onBackToHome?: () => void;
};

/**
 * Hidden terminal state of the renewal and motor (deep link) journeys:
 * MotorSuccessPayment polls the order exactly like the shared SuccessPayment
 * (travel / medical) and shows the motor design.
 */
export default function RenewalSuccessStep({ additionalDetails }: Props) {
  return (
    <MotorSuccessPayment
      orderId={String(additionalDetails?.paymentOrderId ?? '')}
      journeyDetails={additionalDetails}
    />
  );
}
