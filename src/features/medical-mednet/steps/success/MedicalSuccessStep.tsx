import React, { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { SuccessPayment } from '@/features/payment';
import { MedicalStepProps } from '@/features/medical-mednet/types';

interface MedicalSuccessStepProps extends MedicalStepProps {
  onBackToHome: () => void;
}

export default function MedicalSuccessStep({
  additionalDetails,
}: MedicalSuccessStepProps) {
  const navigation = useNavigation<any>();

  // const orderId = 'qIJ8DsHLRU+gHIVXQe9Ibw=='
  const orderId =  (additionalDetails as any)?.paymentOrderId ??
    (additionalDetails as any)?.orderId ??
    '';

  const detailsList = useMemo(
    () => [
      {
        label: 'Insured Person',
        path: 'additionalDetails.personalDetails.fullName',
        type: 'string',
      },
      {
        label: 'No. of Insured members',
        type: 'string',
        template: '${additionalDetails.policyMembers.length}',
      },
      {
        label: 'National ID Number',
        path: 'additionalDetails.personalDetails.nationalId',
        type: 'string',
      },
      {
        label: 'Email',
        path: 'additionalDetails.contactInfo.email',
        type: 'string',
      },
      {
        label: 'Plan Type',
        path: 'additionalDetails.planDetails.planTypeLabel',
        type: 'string',
      },
      {
        label: 'Effective Date',
        path: 'additionalDetails.insertMemberRes.oMember.EffectiveDate',
        type: 'date',
      },
      {
        label: 'Expiry Date',
        path: 'additionalDetails.insertMemberRes.oMember.ExpiryDate',
        type: 'date',
      },
      {
        label: 'Segment Code',
        path: 'additionalDetails.quotationNumber',
        type: 'string',
      },
      {
        label: 'Mobile Number',
        path: 'additionalDetails.contactInfo.phone',
        type: 'string',
      },
    ],
    [],
  );

  return (
    <SuccessPayment
      orderId={String(orderId)}
      desc1="Thank you for choosing Chaabi Assurance medical insurance!"
      desc2="Your health is our priority"
      detailsList={detailsList}
    />
  );
}
