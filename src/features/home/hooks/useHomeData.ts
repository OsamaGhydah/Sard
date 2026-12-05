// Data for the personal Home sections (contracts, installment, requests).
//
// PLACEHOLDER: returns the test data from '@/testData' (one file for all
// test data). Wire the real APIs here; the components only depend on these types.

import { HOME_SAMPLE_MODE, HOME_SETUP_STEPS, HOME_TEST_DATA } from '@/testData';

export type HomeContractStatus = 'active' | 'expired';

export type HomeContract = {
  id: string;
  kind: 'motor' | 'travel' | 'medical';
  title: string;
  subtitle: string;
  policyNo: string;
  expiryDate: string; // dd/mm/yyyy
  status: HomeContractStatus;
};

export type HomeInstallment = {
  daysLeft: number;
  contractLabel: string;
  amount: string; // already formatted, e.g. "4,850"
  currency: string;
};

export type HomeRequestStatus = 'review' | 'study' | 'payable';

export type HomeRequest = {
  id: string;
  kind: 'claim' | 'endorsement' | 'quote';
  title: string;
  reference: string;
  subtitle: string;
  status: HomeRequestStatus;
};

// "Prepare your account" checklist for users without contracts yet.
export type HomeSetupStep = {
  key: 'nationalId' | 'twoFactor' | 'personalInfo' | 'firstQuote';
  label: string;
  done: boolean;
};

export type HomeData = {
  contracts: HomeContract[];
  installment: HomeInstallment | null;
  requests: HomeRequest[];
  setupSteps: HomeSetupStep[];
};

export const useHomeData = (enabled: boolean): HomeData => {
  if (!enabled) {
    return { contracts: [], installment: null, requests: [], setupSteps: [] };
  }
  if (HOME_SAMPLE_MODE === 'new') {
    return { contracts: [], installment: null, requests: [], setupSteps: HOME_SETUP_STEPS };
  }
  return HOME_TEST_DATA;
};
