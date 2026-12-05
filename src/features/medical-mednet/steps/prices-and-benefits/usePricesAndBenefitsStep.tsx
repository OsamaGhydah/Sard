import { useEffect, useMemo } from 'react';
import { Colors } from '@/shared/theme/colors';
import { MedicalStepProps } from '@/features/medical-mednet/types';
import { devLog } from '@/shared/utils/logger';
import {
  createStyles,
  type PricesAndBenefitsStyles,
} from '@/features/medical-mednet/steps/prices-and-benefits/PricesAndBenefitsStep.styles';

const STEP_DESCRIPTION = 'Review your personal and plan details.';

export type CoverageKind =
  | 'inpatient'
  | 'outpatient'
  | 'shield'
  | 'headset'
  | 'globe';

export type CoverageBenefitRow = {
  kind: CoverageKind;
  title: string;
  description: string;
  iconBg: string;
  iconColor: string;
};

const COVERAGE_BENEFITS: CoverageBenefitRow[] = [
  {
    kind: 'inpatient',
    title: 'Inpatient Services',
    description:
      'Coverage for hospital admission, surgery, ICU, and related medical expenses',
    iconBg: '#DBEAFE',
    iconColor: '#1D4ED8',
  },
  {
    kind: 'outpatient',
    title: 'Outpatient Services',
    description:
      'Doctor visits, lab tests, and diagnostics with applicable copayments',
    iconBg: '#FFEDD5',
    iconColor: '#EA580C',
  },
  {
    kind: 'shield',
    title: 'Medications & Therapies',
    description:
      'Prescribed medications and physiotherapy sessions included in your plan',
    iconBg: '#D1FAE5',
    iconColor: '#059669',
  },
  {
    kind: 'headset',
    title: '24/7 Emergency Care',
    description:
      'Ambulance services and emergency medical support available anytime',
    iconBg: '#E0F2FE',
    iconColor: '#0284C7',
  },
  {
    kind: 'globe',
    title: 'Pre-existing Conditions',
    description:
      'Coverage for pre-existing medical conditions after waiting period',
    iconBg: '#E2E8F0',
    iconColor: '#475569',
  },
];

export function usePricesAndBenefitsStep({
  props,
}: {
  props: MedicalStepProps;
}) {
  const { additionalDetails, continueFunc, backFunc, setStepDesciption } =
    props;

  const styles = useMemo(
    () => createStyles(Colors) as PricesAndBenefitsStyles,
    [],
  );

  devLog(additionalDetails , 'AddDetails');
  
  const totalPremium = useMemo(
    () => additionalDetails?.pricing?.totalPremium ?? 0,
    [additionalDetails?.pricing?.totalPremium],
  );

  const memberBreakdown = useMemo(
    () => additionalDetails?.pricing?.memberBreakdown ?? [],
    [additionalDetails?.pricing?.memberBreakdown],
  );

  useEffect(() => {
    setStepDesciption?.(STEP_DESCRIPTION);
  }, [setStepDesciption]);

  const onRefuse = () => {
    devLog('Refuse Plan');
  };

  return {
    styles,
    totalPremium,
    memberBreakdown,
    coverageBenefits: COVERAGE_BENEFITS,
    onRefuse,
    continueFunc,
    backFunc,
  };
}
