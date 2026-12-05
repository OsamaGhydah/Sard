/**
 * Types for the Motor Policy Renewal journey.
 *
 * The journey has 2 visible steps (labelled 1/3 and 3/3 to match the supplied
 * designs) plus two hidden terminal states (payment success / payment failure).
 */

import type { Dispatch, SetStateAction } from 'react';

export const MotorRenewalSteps = {
  VehicleInformation: 1,
  Quotation: 2,
  /** Hidden terminal state, not part of the visible step count. */
  Success: 3,
  /** Hidden terminal state, not part of the visible step count. */
  Failure: 4,
} as const;

export type MotorRenewalStep =
  (typeof MotorRenewalSteps)[keyof typeof MotorRenewalSteps];

/** Business status block returned by every invoker data source. */
export interface RenewalApiStatus {
  StatusCode?: number | string | null;
  Reason?: string | null;
}

/** Data source 94 - LoadPolicy. */
export interface LoadPolicyRequest {
  PolicyID: string;
}

export interface RenewalGeneralPolicy {
  DocumentID?: number | null;
  DocumentNo?: number | null;
  VoucherNo?: string | null;
  SegmentCode?: string | null;
  /** Motor plate number; `MT_PLATE_NO` is the key returned by data source 94. */
  MT_PLATE_NO?: string | null;
  PlateNumber?: string | null;
  IssueDate?: string | null;
  EffectiveDate?: string | null;
  ExpiryDate?: string | null;
  NetPremium?: number | null;
  GrossPremium?: number | null;
  TotalFees?: number | null;
  CurrencyCode?: string | null;
  [key: string]: unknown;
}

export interface LoadPolicyResponse {
  GeneralPolicy?: RenewalGeneralPolicy | null;
  Status?: RenewalApiStatus | null;
}

/** Data source 92 - DoRenewalToQuotation. */
export interface DoRenewalToQuotationRequest {
  UserName: string;
  DocumentID: string;
}

export interface RenewalGeneralQuotation {
  DocumentID?: number | null;
  SegmentCode?: string | null;
  CurrencyCode?: string | null;
  NetPremium?: number | null;
  GrossPremium?: number | null;
  TotalFees?: number | null;
  EffectiveDate?: string | null;
  ExpiryDate?: string | null;
  [key: string]: unknown;
}

export interface DoRenewalToQuotationResponse {
  GeneralQuotation?: RenewalGeneralQuotation | null;
  Status?: RenewalApiStatus | null;
}

/** Data source 93 - InsertPolicyFeesAmount. */
export interface InsertPolicyFeesAmountRequest {
  Policy_ID: number;
}

export interface InsertPolicyFeesAmountResponse {
  Err_Msg?: string | null;
  Status?: RenewalApiStatus | null;
}

/** Data source 45 - CALCULATEQUOTATION. */
export interface CalculateQuotationRequest {
  DocumentID: number;
  CheckForApproval: boolean;
  GetClausesOnCalcuate: boolean;
}

export interface CalculateQuotationResponse {
  Status?: RenewalApiStatus | null;
  [key: string]: unknown;
}

/** Data source 91 - LOADQUOTATION. */
export interface LoadQuotationRequest {
  QuotationID: number;
}

export interface LoadQuotationResponse {
  GeneralQuotation?: RenewalGeneralQuotation | null;
  /** Interest/subject rows, used by the shared motor covers component. */
  PolicyInterests?: Array<Record<string, unknown>> | null;
  Status?: RenewalApiStatus | null;
}

/** Shared journey state, mirrors the travel / medical `additionalDetails`. */
export interface MotorRenewalDetails {
  /** Original policy id the renewal started from. */
  policyId?: number | string;
  /** Full data source 94 response. */
  loadPolicyResponse?: LoadPolicyResponse;
  /** Renewal quotation document id produced by data source 92. */
  quotationDocumentId?: number;
  /** Full data source 92 response. */
  renewalQuotationResponse?: DoRenewalToQuotationResponse;
  /** Full data source 91 response - authoritative quotation shown on screen. */
  quotationResponse?: LoadQuotationResponse;
  /** Cart id returned by AddToCartSingleProduct. */
  cartId?: string;
  /** PayFort order id, used by the success step polling. */
  paymentOrderId?: string;
  /** Coupon code applied to the cart; locks the code field until Back. */
  appliedCoupon?: string;
  /** "Get exclusive offers" checkbox; sent to the cart for the backend. */
  receivePromotions?: boolean;
}

export interface MotorRenewalBaseStepProps {
  additionalDetails: MotorRenewalDetails;
  setAdditionalDetails: Dispatch<SetStateAction<MotorRenewalDetails>>;
  setIsLoading: (value: boolean) => void;
}

export interface MotorRenewalStepProps extends MotorRenewalBaseStepProps {
  policyId: number | string;
  backFunc: () => void;
  continueFunc: () => void;
  failedPaymentFunc: () => void;
  setStepDesciption?: (text: string) => void;
}
