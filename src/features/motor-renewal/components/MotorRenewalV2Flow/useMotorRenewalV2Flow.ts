import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { openSnackBar } from '@/shared/utils/helpers';
import { GetPolicyApi, GetVehicleApi } from '@/features/motor-new';
import { buildKycPrefill } from '@/features/kyc';
import { devLog } from '@/shared/utils/logger';
import { LoadQuotationResponse, MotorRenewalDetails } from '@/features/motor-common';
import { addToCartSingleProductApi } from '@/shared/api/cart.api';
import { CartType, newProductId } from '@/shared/config/env';
import {
  buildRenewalCartInfo,
  parseCartId,
  pickField,
} from '@/features/motor-renewal/helpers';
import { ensureShippingAddress } from '@/features/motor-common';
import {
  buildGetPolicyPayload,
  buildGetVehicleRequest,
  checkVehicleAssessment,
} from '@/features/motor-renewal/api/renewalJif.api';

/**
 * New renewal journey: renewal policy details, then the motor vehicle and
 * quick pricing steps, then the deep-link KYC steps, then renewal payment.
 */
export const MotorRenewalV2Steps = {
  PolicyDetails: 1,
  VehicleInformation: 2,
  QuickPricing: 3,
  KycForm: 4,
  UploadDocuments: 5,
  Quotation: 6,
  /** Hidden terminal state, not part of the visible step count. */
  Success: 7,
  /** Hidden terminal state, not part of the visible step count. */
  Failure: 8,
} as const;

export type MotorRenewalV2Step =
  (typeof MotorRenewalV2Steps)[keyof typeof MotorRenewalV2Steps];

/** Renewal state plus the motor / KYC keys the reused steps read and write. */
export type MotorRenewalV2Details = MotorRenewalDetails & Record<string, any>;

type StepData = {
  title: string;
  desc: string;
  infoDesc?: string;
};

export const TOTAL_VISIBLE_STEPS = 6;

// Titles and banners are taken from the journeys each step is reused from.
const stepsData: Record<number, StepData> = {
  [MotorRenewalV2Steps.PolicyDetails]: {
    title: 'Policy Details',
    desc: '',
  },
  [MotorRenewalV2Steps.VehicleInformation]: {
    title: 'Vehicle Information',
    desc: '',
  },
  [MotorRenewalV2Steps.QuickPricing]: {
    title: 'Quick Pricing',
    desc: '',
    infoDesc:
      'This is an estimated premium based on limited details. Your final price may change after a full application.',
  },
  [MotorRenewalV2Steps.KycForm]: {
    title: 'KYC Form',
    desc: '',
  },
  [MotorRenewalV2Steps.UploadDocuments]: {
    title: 'KYC Form',
    desc: 'Upload the required documents to complete your insurance Application.',
  },
  [MotorRenewalV2Steps.Quotation]: {
    title: 'Quotation',
    desc: '',
    infoDesc:
      "This is a final premium based on details you've provided and the results of you vehicle's physical assessment results.",
  },
};

const asRecord = (value: unknown): Record<string, any> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, any>)
    : {};

export const useMotorRenewalV2Flow = (policyId: number | string) => {
  const [activeStep, setActiveStep] = useState<MotorRenewalV2Step>(
    MotorRenewalV2Steps.PolicyDetails,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [stepDescriptionOverride, setStepDescriptionOverride] = useState<
    string | undefined
  >();
  const [additionalDetails, setAdditionalDetails] =
    useState<MotorRenewalV2Details>(() => ({ policyId }));
  const [kycUserData, setKycUserData] = useState<any>({});
  const [showRejectedModal, setShowRejectedModal] = useState(false);

  const userInfo = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
    shallowEqual,
  );

  // Safety net against double taps: a step may only move once until the new
  // step has actually rendered.
  const stepLockedRef = useRef(false);

  useEffect(() => {
    setAdditionalDetails(prev =>
      prev.policyId === policyId ? prev : { ...prev, policyId },
    );
  }, [policyId]);

  const goToStep = useCallback((step: MotorRenewalV2Step) => {
    if (stepLockedRef.current) return;
    stepLockedRef.current = true;
    setActiveStep(step);
  }, []);

  useEffect(() => {
    stepLockedRef.current = false;
    setStepDescriptionOverride(undefined);
  }, [activeStep]);

  /**
   * Policy Details "Next", after 92 -> 93 -> 45 -> 91 succeeded:
   * JIF GetVehicle -> JIF GetPolicy -> vehicle assessment (data source 80).
   * Returning false keeps the user on Policy Details.
   */
  const onQuotationLoaded = useCallback(
    async (quotation: LoadQuotationResponse): Promise<boolean> => {
      // Vehicle row from data source 96 (GeneralInterest).
      const interest = quotation?.PolicyInterests?.[0];
      const read = (keys: string[]) => {
        const value = pickField([interest], keys);
        return value == null ? '' : String(value).trim();
      };

      // PlateNoNumbers comes as "<plate code>-<plate number>" (e.g.
      // "36-31601"); PlateCode is returned null.
      const plateParts = read(['PlateNoNumbers']).split('-');
      const plateNumber = plateParts.length > 1 ? plateParts.slice(1).join('-') : plateParts[0];
      const plateCode =
        read(['PlateCode']) || (plateParts.length > 1 ? plateParts[0] : '');

      const vehicle = {
        CHASE_NUM: read(['ChassisNo']),
        PLATE_NUM: plateNumber,
        PLATE_DIST: plateCode,
        REGISTRATION_NUMBER: read(['LicenseNo']),
      };
      const sumInsured = Number(read(['SumInsured']));
      devLog('Renewal V2 vehicle identifiers', { ...vehicle, sumInsured });

      // Same rule as the motor entry form: chassis alone, or plate +
      // registration.
      const enteredVehicle = vehicle.CHASE_NUM
        ? {
            CHASE_NUM: vehicle.CHASE_NUM,
            PLATE_NUM: '',
            PLATE_DIST: '',
            REGISTRATION_NUMBER: '',
          }
        : vehicle;

      if (
        !enteredVehicle.CHASE_NUM &&
        !(enteredVehicle.PLATE_NUM && enteredVehicle.REGISTRATION_NUMBER)
      ) {
        openSnackBar('Vehicle details are missing from the quotation.', false, true);
        return false;
      }
      if (!Number.isFinite(sumInsured) || sumInsured <= 0) {
        openSnackBar('Sum Insured is missing from the quotation.', false, true);
        return false;
      }

      const vehicleRes = await GetVehicleApi(
        buildGetVehicleRequest(enteredVehicle),
      );
      const vehicleData = asRecord(vehicleRes);
      devLog('Renewal V2 GetVehicle response keys', Object.keys(vehicleData));

      const policyResponse: any = await GetPolicyApi(
        buildGetPolicyPayload({
          data: vehicleData,
          enteredVehicle,
          sumInsured,
          userInfo,
        }),
      );
      devLog(
        'Renewal V2 GetPolicy response keys',
        Object.keys(asRecord(policyResponse)),
      );

      const assessment = await checkVehicleAssessment(policyResponse);
      devLog('Renewal V2 accidents count', assessment.noOfClaims);
      devLog('Renewal V2 CheckAssessment response', assessment.response);

      // Same merge as the motor journey, so the reused motor steps find the
      // JIF fields at the top level.
      setAdditionalDetails(prev => ({
        ...prev,
        ...vehicleData,
        ...asRecord(policyResponse),
        policyResponse,
        SumInsured: sumInsured,
        GeneralQuotation: quotation.GeneralQuotation,
        PolicyInterests: quotation.PolicyInterests,
      }));

      if (assessment.rejected) {
        setShowRejectedModal(true);
        return false;
      }
      return true;
    },
    [userInfo],
  );

  // Quick Pricing may recalculate the quotation (cover changes land on the
  // top-level GeneralQuotation); the payment step reads quotationResponse.
  const onQuickPricingContinue = useCallback(() => {
    setAdditionalDetails(prev => ({
      ...prev,
      fillMethod: 'Manual',
      quotationResponse: {
        ...prev.quotationResponse,
        GeneralQuotation:
          prev.GeneralQuotation ?? prev.quotationResponse?.GeneralQuotation,
        PolicyInterests:
          prev.PolicyInterests ?? prev.quotationResponse?.PolicyInterests,
      },
    }));
    // The KYC method selection is skipped: prefill exactly as its "Manually"
    // option does.
    setKycUserData(buildKycPrefill(additionalDetails));
    goToStep(MotorRenewalV2Steps.KycForm);
  }, [additionalDetails, goToStep]);

  /**
   * Upload Documents -> Quotation. The journey's one cart is created here (same
   * call as the renewal quotation step); when the cart already exists it is
   * reused, and Quotation never creates another.
   */
  const onUploadContinue = useCallback(async () => {
    if (additionalDetails.cartId) {
      goToStep(MotorRenewalV2Steps.Quotation);
      return;
    }

    const quotation =
      additionalDetails.quotationResponse?.GeneralQuotation ??
      additionalDetails.GeneralQuotation;
    const netPremium = Number(quotation?.NetPremium);
    if (quotation?.DocumentID == null || !Number.isFinite(netPremium)) {
      openSnackBar('Quotation details are missing. Please try again.', false, true);
      return;
    }

    setIsLoading(true);
    try {
      const response = await addToCartSingleProductApi({
        Quantity: netPremium * 1000,
        CartType: CartType,
        ProductId: newProductId.motorRenewal,
        additionalDetails: buildRenewalCartInfo(additionalDetails, {
          activeStep: 3,
          PolicyID: String(policyId),
          DocumentID: quotation.DocumentID,
          NetPremium: netPremium,
        }),
      });
      // The payment widget rejects a cart without a shipping address.
      await ensureShippingAddress();

      const cartId = parseCartId(response);
      devLog('Renewal V2 cart created', cartId);
      if (!cartId) throw new Error('Cart id missing');

      setAdditionalDetails(prev => ({ ...prev, cartId }));
      goToStep(MotorRenewalV2Steps.Quotation);
    } catch (error) {
      devLog('Renewal V2 cart creation error', error);
      openSnackBar('Something went wrong. Please try again.', false, true);
    } finally {
      setIsLoading(false);
    }
  }, [additionalDetails, goToStep, policyId]);

  const currentStepData = stepsData[activeStep];
  const currentStepDescription =
    stepDescriptionOverride ?? currentStepData?.desc ?? '';

  const commonStepProps = useMemo(
    () => ({
      policyId,
      additionalDetails,
      setAdditionalDetails,
      setIsLoading,
      failedPaymentFunc: () => goToStep(MotorRenewalV2Steps.Failure),
      setStepDesciption: setStepDescriptionOverride,
    }),
    [additionalDetails, goToStep, policyId],
  );

  return {
    activeStep,
    totalSteps: TOTAL_VISIBLE_STEPS,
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
  };
};
