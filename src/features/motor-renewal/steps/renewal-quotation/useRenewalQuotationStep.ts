import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addToCartSingleProductApi,
  updateCartInfoApi,
} from '@/shared/api/cart.api';
import { CartType, newProductId } from '@/shared/config/env';
import { openSnackBar } from '@/shared/utils/helpers';
import { MotorRenewalStepProps } from '@/features/motor-common';
import { LoadQuotationResponse } from '@/features/motor-common';
import { EMPTY_VALUE } from '@/features/motor-renewal/constants';
import { calculateRenewalQuotation, ensureShippingAddress, getStatusReason, insertDocumentDiscount, isSuccessStatus, loadRenewalQuotation, unwrapResponse } from '@/features/motor-common';
import { ApplyCoupon } from '@/shared/api/apiInvokerController';
import {
  buildRenewalCartInfo,
  parseCartId,
  safeAmount,
  safeValue,
} from '@/features/motor-renewal/helpers';
import { devLog } from '@/shared/utils/logger';

const GENERIC_ERROR = 'Something went wrong. Please try again.';
// Discount type the quotation uses for coupon discounts (data source 95).
const COUPON_DISCOUNT_TYPE_ID = '21';

export function useRenewalQuotationStep(props: MotorRenewalStepProps) {
  const {
    policyId,
    additionalDetails,
    setAdditionalDetails,
    setIsLoading,
    setStepDesciption,
    backFunc,
  } = props;

  const [isPaymentDisabled, setIsPaymentDisabled] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const appliedCoupon = additionalDetails.appliedCoupon;

  const isMountedRef = useRef(true);
  // Guards against a second cart/payment request while one is in flight.
  const submittingRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setStepDesciption?.('');
  }, [setStepDesciption]);

  const generalQuotation =
    additionalDetails.quotationResponse?.GeneralQuotation ?? undefined;

  const quotationDocumentId =
    generalQuotation?.DocumentID ?? additionalDetails.quotationDocumentId;

  const netPremium =
    typeof generalQuotation?.NetPremium === 'number'
      ? generalQuotation.NetPremium
      : undefined;

  const quotation = useMemo(
    () => ({
      quotationNumber: safeValue(generalQuotation?.SegmentCode),
      currencyCode:
        safeValue(generalQuotation?.CurrencyCode) === EMPTY_VALUE
          ? 'JOD'
          : safeValue(generalQuotation?.CurrencyCode),
      premium: safeAmount(netPremium),
    }),
    [generalQuotation, netPremium],
  );

  // Full journey state + renewal keys, so the cart update keeps earlier data.
  const cartAdditionalDetails = buildRenewalCartInfo(additionalDetails, {
    activeStep: 3,
    PolicyID: String(policyId),
    DocumentID: quotationDocumentId,
    NetPremium: netPremium,
  });

  // The one cart for this renewal: created the first time the step opens
  // (apply-coupon needs it; older carts were cleared with 94) and reused when
  // the user comes back. Buy Now only updates it.
  useEffect(() => {
    if (quotationDocumentId == null || netPremium == null) return;
    if (additionalDetails.cartId) return;

    const createCart = async () => {
      const response = await addToCartSingleProductApi({
        Quantity: netPremium * 1000,
        CartType: CartType,
        ProductId: newProductId.motorRenewal,
        additionalDetails: cartAdditionalDetails,
      });
      // The payment widget rejects a cart without a shipping address.
      await ensureShippingAddress();

      const cartId = parseCartId(response);
      if (isMountedRef.current) {
        setAdditionalDetails(prev => ({ ...prev, cartId }));
      }
    };

    setIsLoading(true);
    createCart()
      .catch(error => {
        devLog('Renewal cart creation error', error);
        openSnackBar(GENERIC_ERROR, false, true);
      })
      .finally(() => isMountedRef.current && setIsLoading(false));
  }, []);

  const onBuyNow = useCallback(async (): Promise<boolean> => {
    if (submittingRef.current) return false;

    if (
      quotationDocumentId == null ||
      netPremium == null ||
      !additionalDetails.cartId
    ) {
      openSnackBar('Quotation details are missing. Please try again.', false, true);
      return false;
    }

    submittingRef.current = true;
    setIsPaymentDisabled(true);
    setIsLoading(true);

    try {
      // Same cart, final premium (after any coupon or cover change).
      await updateCartInfoApi({
        cartId: additionalDetails.cartId,
        productId: newProductId.motorRenewal,
        quantity: netPremium * 1000,
        cartType: CartType,
        AdditionalInfo: cartAdditionalDetails,
      });
      return isMountedRef.current;
    } catch (error) {
      devLog('Renewal checkout preparation error', error);
      openSnackBar(GENERIC_ERROR, false, true);
      return false;
    } finally {
      // PayFortSDK doesn't call back when its token request fails, so the
      // button must not stay disabled waiting for it.
      if (isMountedRef.current) setIsPaymentDisabled(false);
      submittingRef.current = false;
      if (isMountedRef.current) setIsLoading(false);
    }
  }, [
    additionalDetails.cartId,
    cartAdditionalDetails,
    netPremium,
    quotationDocumentId,
    setIsLoading,
  ]);

  // apply-coupon -> 95 (discount on the quotation) -> 45 (calculate) -> 91
  // (load). Once applied the code is locked; Back removes it from the cart.
  const onApplyCoupon = useCallback(async () => {
    const code = couponCode.trim();
    if (!code || appliedCoupon || quotationDocumentId == null) return;

    setIsLoading(true);
    try {
      const couponRes: any = await ApplyCoupon({ cartType: 1, couponCode: code });
      // apply-coupon returns the cart in PascalCase (CouponDiscount, IsValid, ...)
      const couponError =
        couponRes?.CouponValidationErrorMessage ?? couponRes?.errorMessage;
      if (
        couponError ||
        couponRes?.IsValid === false ||
        !(Number(couponRes?.CouponDiscount) > 0)
      ) {
        openSnackBar(couponError || 'This coupon is not valid.', false, true);
        return;
      }

      const discountValue = Number(couponRes?.DiscountValue) || 0;
      const isPercent = couponRes?.DiscountType === 'by_percent';

      // 95's StatusCode isn't checked for now (returns 0 on what looks like success)
      await insertDocumentDiscount({
        DiscountPercentage: isPercent ? discountValue : 0,
        DiscountAmount: isPercent ? 0 : discountValue,
        DiscountTypeID: COUPON_DISCOUNT_TYPE_ID,
        DocumentId: String(quotationDocumentId),
      });

      const calcRes = await calculateRenewalQuotation({
        DocumentID: quotationDocumentId,
        CheckForApproval: false,
        GetClausesOnCalcuate: false,
      });
      if (!isSuccessStatus(calcRes?.Status)) {
        throw new Error(getStatusReason(calcRes?.Status) ?? GENERIC_ERROR);
      }

      const quotationRes = await loadRenewalQuotation({
        QuotationID: quotationDocumentId,
      });
      if (!quotationRes?.GeneralQuotation) {
        throw new Error(getStatusReason(quotationRes?.Status) ?? GENERIC_ERROR);
      }

      if (!isMountedRef.current) return;
      setAdditionalDetails(prev => ({
        ...prev,
        quotationResponse: quotationRes,
        appliedCoupon: code,
      }));
      openSnackBar('The Coupon Is Applied Successfully', true, true);
    } catch (error: any) {
      devLog('Renewal coupon error', error);
      openSnackBar(error?.message || GENERIC_ERROR, false, true);
    } finally {
      if (isMountedRef.current) setIsLoading(false);
    }
  }, [appliedCoupon, couponCode, quotationDocumentId, setAdditionalDetails, setIsLoading]);

  // Back keeps the coupon: the cart and the quotation are reused when the user
  // returns, and the quotation can't drop its discount (no delete API), so the
  // coupon stays applied and locked in both.
  const onBack = useCallback(() => {
    backFunc();
  }, [backFunc]);

  /**
   * Called by the shared motor covers component after it inserts or deletes a
   * cover and re-runs data sources 45 + 91, so the premium shown here always
   * matches the recalculated quotation.
   */
  const onQuotationChanged = useCallback(
    (response: unknown) => {
      const refreshed = unwrapResponse<LoadQuotationResponse>(response);
      if (!refreshed?.GeneralQuotation || !isMountedRef.current) return;
      setAdditionalDetails(prev => ({
        ...prev,
        quotationResponse: refreshed,
      }));
    },
    [setAdditionalDetails],
  );

  const resetPayment = useCallback(() => {
    if (!isMountedRef.current) return;
    setShowPayment(false);
    setIsPaymentDisabled(false);
  }, []);

  return {
    ...quotation,
    quotationDocumentId,
    onQuotationChanged,
    isPaymentDisabled,
    showPayment,
    setShowPayment,
    onBuyNow,
    resetPayment,
    couponCode: appliedCoupon ?? couponCode,
    setCouponCode,
    isCouponApplied: Boolean(appliedCoupon),
    onApplyCoupon,
    onBack,
  };
}
