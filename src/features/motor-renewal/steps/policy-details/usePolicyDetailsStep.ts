import { deactivateAllCartsApi } from '@/shared/api/cart.api';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { openSnackBar } from '@/shared/utils/helpers';
import { devLog } from '@/shared/utils/logger';
import { LoadPolicyResponse, LoadQuotationResponse, MotorRenewalStepProps } from '@/features/motor-common';
import { RENEWAL_USER_NAME, doRenewalToQuotation, getStatusReason, insertPolicyFeesAmount, isSuccessStatus, loadPolicy } from '@/features/motor-common';
import { loadQuotationInterest } from '@/features/motor-renewal/api/renewalJif.api';
import {
  pickField,
  safeAmount,
  safeDate,
  safeValue,
} from '@/features/motor-renewal/helpers';

const GENERIC_ERROR = 'Something went wrong. Please try again.';

export type PolicyDetailsStepProps = MotorRenewalStepProps & {
  /**
   * Runs after 91 succeeds (JIF GetVehicle + GetPolicy + assessment).
   * Returning false keeps the user on Policy Details.
   */
  onQuotationLoaded: (quotation: LoadQuotationResponse) => Promise<boolean>;
};

export function usePolicyDetailsStep(props: PolicyDetailsStepProps) {
  const {
    policyId,
    additionalDetails,
    setAdditionalDetails,
    setIsLoading,
    continueFunc,
    onQuotationLoaded,
  } = props;

  const [isPolicyLoading, setIsPolicyLoading] = useState(true);
  const [isPricing, setIsPricing] = useState(false);

  const isMountedRef = useRef(true);
  // Guards against a second View Price request while one is in flight, even
  // before the disabled state has been committed to the UI.
  const pricingRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const generalPolicy =
    additionalDetails.loadPolicyResponse?.GeneralPolicy ?? undefined;

  /** Data source 94 - initial load. */
  useEffect(() => {
    // Coming back to this step: the policy is already loaded and the cart
    // already exists, so don't reload 94 or deactivate (kill) that cart.
    if (additionalDetails.loadPolicyResponse) {
      setIsPolicyLoading(false);
      return;
    }

    let cancelled = false;

    const run = async () => {
      setIsPolicyLoading(true);
      setIsLoading(true);
      try {
        // Clear older carts alongside 94; the Quotation step then creates
        // the single cart for this renewal. A failed clear must not block 94.
        const [response] = await Promise.all([
          loadPolicy({ PolicyID: String(policyId) }) as Promise<LoadPolicyResponse>,
          deactivateAllCartsApi().catch(error =>
            devLog('Deactivate carts error', error),
          ),
        ]);

        if (cancelled || !isMountedRef.current) return;

        if (!isSuccessStatus(response?.Status)) {
          openSnackBar(
            getStatusReason(response?.Status) ?? GENERIC_ERROR,
            false,
            true,
          );
          return;
        }

        setAdditionalDetails(prev => ({
          ...prev,
          policyId,
          loadPolicyResponse: response,
        }));
      } catch (error) {
        if (cancelled || !isMountedRef.current) return;
        devLog('LoadPolicy error', error);
        openSnackBar(GENERIC_ERROR, false, true);
      } finally {
        if (!cancelled && isMountedRef.current) {
          setIsPolicyLoading(false);
          setIsLoading(false);
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [policyId]);

  /**
   * Fields shown on the Vehicle Information step, mirroring the web screen.
   * Everything is read from data source 94; the invoker returns motor fields
   * under inconsistent casing, so each one is looked up through its candidate
   * keys and falls back to a `-` placeholder when absent.
   */
  const fields = useMemo(() => {
    const sources = [
      generalPolicy as Record<string, unknown> | undefined,
      additionalDetails.loadPolicyResponse as
        | Record<string, unknown>
        | undefined,
    ];
    const read = (keys: string[]) => pickField(sources, keys);

    return {
      // Policy Overview
      segmentCode: safeValue(
        read(['SegmentCode', 'segmentCode', 'SEGMENT_CODE']),
      ),
      // Policy Duration
      issueDate: safeDate(read(['IssueDate', 'issueDate', 'ISSUE_DATE'])),
      effectiveDate: safeDate(read(['EffectiveDate', 'effectiveDate'])),
      expiryDate: safeDate(read(['ExpiryDate', 'expiryDate'])),
      // Current Premium
      netPremium: safeAmount(read(['NetPremium', 'netPremium'])),
      grossPremium: safeAmount(read(['GrossPremium', 'grossPremium'])),
      totalFees: safeAmount(read(['TotalFees', 'totalFees'])),
      currencyCode: safeValue(read(['CurrencyCode', 'currencyCode'])),
    };
  }, [additionalDetails.loadPolicyResponse, generalPolicy]);

  /**
   * Next sequence, executed in dependency order:
   *  92 DoRenewalToQuotation -> 93 InsertPolicyFeesAmount ->
   *  96 LoadQuotationInterest -> JIF + assessment (onQuotationLoaded)
   */
  const onViewPrice = useCallback(async () => {
    if (pricingRef.current) return;

    // One quotation per journey: 92 returns the same quotation again and 93
    // would add the fees again. JIF + assessment already passed for it too.
    if (
      additionalDetails.quotationDocumentId != null &&
      additionalDetails.quotationResponse?.GeneralQuotation
    ) {
      continueFunc();
      return;
    }

    pricingRef.current = true;
    setIsPricing(true);
    setIsLoading(true);

    try {
      const renewalRes = await doRenewalToQuotation({
        UserName: RENEWAL_USER_NAME,
        DocumentID: String(policyId),
      });

      const quotationDocumentId = renewalRes?.GeneralQuotation?.DocumentID;

      // The backend may answer with StatusCode 0 ("the policy is already
      // Renewal Quotation") while still returning a usable quotation. That is a
      // recoverable case and must not block the user.
      if (!isSuccessStatus(renewalRes?.Status) && !quotationDocumentId) {
        openSnackBar(
          getStatusReason(renewalRes?.Status) ?? GENERIC_ERROR,
          false,
          true,
        );
        return;
      }

      if (typeof quotationDocumentId !== 'number') {
        openSnackBar(
          getStatusReason(renewalRes?.Status) ??
            'Renewal quotation is missing. Please try again.',
          false,
          true,
        );
        return;
      }

      const feesRes = await insertPolicyFeesAmount({
        Policy_ID: quotationDocumentId,
      });
      if (!isSuccessStatus(feesRes?.Status)) {
        openSnackBar(
          getStatusReason(feesRes?.Status) ||
            (feesRes?.Err_Msg ? String(feesRes.Err_Msg) : GENERIC_ERROR),
          false,
          true,
        );
        return;
      }

      const interestRes = await loadQuotationInterest({
        DocumentID: quotationDocumentId,
        SubjectSerial: 1,
      });
      if (
        !isSuccessStatus(interestRes?.Status) ||
        !interestRes?.GeneralInterest
      ) {
        openSnackBar(
          getStatusReason(interestRes?.Status) ?? GENERIC_ERROR,
          false,
          true,
        );
        return;
      }

      devLog('Renewal V2 DoRenewal status', renewalRes?.Status);
      devLog(
        'Renewal V2 DoRenewal quotation',
        renewalRes?.GeneralQuotation?.NetPremium,
        renewalRes?.GeneralQuotation?.SegmentCode,
      );

      // DoRenewal is the quotation (price, document id) for the rest of the
      // journey; 96 supplies the vehicle row in place of 91's PolicyInterests.
      const quotationRes: LoadQuotationResponse = {
        GeneralQuotation: renewalRes?.GeneralQuotation,
        PolicyInterests: [interestRes.GeneralInterest],
        Status: renewalRes?.Status,
      };

      if (!isMountedRef.current) return;
      if (!(await onQuotationLoaded(quotationRes))) return;
      if (!isMountedRef.current) return;

      setAdditionalDetails(prev => ({
        ...prev,
        quotationDocumentId,
        renewalQuotationResponse: renewalRes,
        quotationResponse: quotationRes,
      }));

      continueFunc();
    } catch (error) {
      devLog('Renewal View Price error', error);
      openSnackBar(GENERIC_ERROR, false, true);
    } finally {
      pricingRef.current = false;
      if (isMountedRef.current) {
        setIsPricing(false);
        setIsLoading(false);
      }
    }
  }, [
    additionalDetails.quotationDocumentId,
    additionalDetails.quotationResponse?.GeneralQuotation,
    continueFunc,
    onQuotationLoaded,
    policyId,
    setAdditionalDetails,
    setIsLoading,
  ]);

  return {
    fields,
    isPolicyLoading,
    isPricing,
    onViewPrice,
  };
}
