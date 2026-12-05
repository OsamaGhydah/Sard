import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { openSnackBar } from '@/shared/utils/helpers';
import { InvokeDataSource } from '@/shared/store/actions/IntegrationActions';
import { DataSourcesIds } from '@/shared/config/env';
import { updateCartInfoApi } from '@/shared/api/cart.api';
import { MedicalStepProps } from '@/features/medical-mednet/types';
import { devLog } from '@/shared/utils/logger';

type Args = {
  props: MedicalStepProps & { ProductId?: number };
};

function extractCalculatePolicyFailureMessage(res: any) {
  const root = res?.content ?? res;
  return (
    root?.Status?.Reason ||
    root?.strErrorMessage ||
    root?.Status?.strErrorMessage ||
    'Transaction was not successfully completed. Please check members effective dates and try again.'
  );
}


export function useMedicalQuotationStep({ props }: Args) {
  const {
    additionalDetails,
    setAdditionalDetails,
    setIsLoading,
    backFunc,
    setStepDesciption,
  } = props;

  const policyId =
    additionalDetails?.insertPolicyRes?.PolicyID ??
    additionalDetails?.PolicyID ??
    additionalDetails?.policyId ??
    additionalDetails?.policyID ??
    additionalDetails?.PolicyId;

  const cartId =
    (additionalDetails as any)?.cartId ??
    (additionalDetails as any)?.cardId ??
    '';

  const lastSyncKeyRef = useRef<string>('');
  const lastSyncOkRef = useRef<boolean>(false);
  const [latestCalcRes, setLatestCalcRes] = useState<any | null>(null);
  const [paymentBlockMessage, setPaymentBlockMessage] = useState<string | null>(
    null,
  );

  const memberCount = additionalDetails?.policyMembers?.length;

  const planType =
    additionalDetails?.planDetails?.planTypeLabel ??
    additionalDetails?.planDetails?.planDescription ??
    additionalDetails?.planDetails?.planType ??
    '';

  const quotationNumber = latestCalcRes?.PolicySegment ?? '';
  const totalPremium = latestCalcRes?.PolicyPremium ?? 0;

  devLog(props.additionalDetails , 'Add.Details' );

  useEffect(() => {
    setStepDesciption?.('');
  }, [setStepDesciption]);

  const calculatePolicy = useCallback(async () => {
    const idStr = policyId != null ? String(policyId) : '';
    if (!idStr) return null;

    try {
      const payload = {
        ID: idStr,
        CREATED_BY: 'ONLINE',
      };

      const res: any = await InvokeDataSource(
        DataSourcesIds.CalculatePolicy,
        payload,
      );

      const root = res?.content ?? res;
      const statusCode = root?.Status?.StatusCode;

      if (statusCode === 0) {
        const message = extractCalculatePolicyFailureMessage(res);
        setPaymentBlockMessage(message);
        openSnackBar(message, false, true);
        return null;
      }

      setPaymentBlockMessage(null);
      return res;
    } catch (e) {
      devLog(e, 'CalculatePolicy error');
      openSnackBar('Something went wrong', false, true);
      return null;
    }
  }, [policyId]);

  const syncQuotationAndCart = useCallback(
    async (opts?: { retryUpdateOnce?: boolean }) => {
      const productId =
        props.ProductId ?? (additionalDetails as any)?.ProductId ?? '';

      if (!policyId) {
        openSnackBar('PolicyId is missing. Please try again.', false, true);
        return false;
      }
      if (!cartId) {
        openSnackBar('CartId is missing. Please try again.', false, true);
        return false;
      }
      if (!productId) {
        openSnackBar('ProductId is missing. Please try again.', false, true);
        return false;
      }

      const syncKey = `${String(policyId)}|${String(cartId)}|${String(productId)}`;

      const calcRes = await calculatePolicy();
      if (!calcRes) return false; // message already shown
      setLatestCalcRes(calcRes);

      const calcRoot = calcRes?.content ?? calcRes;
      const premium = calcRoot?.PolicyPremium;
      if (typeof premium !== 'number') {
        openSnackBar(
          'Quotation premium is missing. Please try again.',
          false,
          true,
        );
        return false;
      }

      const nextAdditionalDetails = {
        ...additionalDetails,
        quotationResponse: calcRoot,
        quotationNumber: calcRoot?.PolicySegment ?? '',
        totalPremium: premium,
      };

      const AdditionalInfo = JSON.stringify(nextAdditionalDetails);

      try {
        await updateCartInfoApi({
          productId,
          quantity: premium * 1000,
          cartType: 1,
          AdditionalInfo,
          cartId,
        });
      } catch (e) {
        if (opts?.retryUpdateOnce) {
          try {
            await updateCartInfoApi({
              productId,
              quantity: premium * 1000,
              cartType: 1,
              AdditionalInfo,
              cartId,
            });
          } catch (e2) {
            devLog(e2, 'updateCartInfo error');
            openSnackBar(
              'Failed to update cart. Please try again.',
              false,
              true,
            );
            return false;
          }
        } else {
          devLog(e, 'updateCartInfo error');
          openSnackBar('Failed to update cart. Please try again.', false, true);
          return false;
        }
      }

      setAdditionalDetails?.(nextAdditionalDetails);
      lastSyncKeyRef.current = syncKey;
      lastSyncOkRef.current = true;
      return true;
    },
    [
      additionalDetails,
      cartId,
      calculatePolicy,
      policyId,
      props.ProductId,
      setAdditionalDetails,
    ],
  );

  useEffect(() => {
    const run = async () => {
      try {
        setIsLoading?.(true);
        lastSyncOkRef.current = false;
        setLatestCalcRes(null);
        setPaymentBlockMessage(null);
        await syncQuotationAndCart();
      } finally {
        setIsLoading?.(false);
      }
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [policyId]);

  const prepareForPayment = useCallback(async () => {
    try {
      setIsLoading?.(true);
      const productId =
        props.ProductId ?? (additionalDetails as any)?.ProductId ?? '';
      const syncKey = `${String(policyId)}|${String(cartId)}|${String(productId)}`;

      if (paymentBlockMessage) return false;

      // If we already synced successfully on page-load for this exact key,
      // don't add extra API overhead on Buy Now.
      if (!(lastSyncOkRef.current && lastSyncKeyRef.current === syncKey)) {
        const ok = await syncQuotationAndCart({ retryUpdateOnce: true });
        if (!ok) return false; // user can press again to retry
      }
      return true;
    } catch (e) {
      devLog(e, 'prepareForPayment error');
      openSnackBar('Something went wrong', false, true);
      return false;
    } finally {
      setIsLoading?.(false);
    }
  }, [
    syncQuotationAndCart,
    setIsLoading,
    additionalDetails,
    cartId,
    policyId,
    props.ProductId,
    paymentBlockMessage,
  ]);

  return useMemo(
    () => ({
      quotationNumber,
      totalPremium,
      planType,
      memberCount,
      prepareForPayment,
      paymentBlockMessage,
      onBack: backFunc,
    }),
    [
      quotationNumber,
      totalPremium,
      planType,
      memberCount,
      prepareForPayment,
      paymentBlockMessage,
      backFunc,
    ],
  );
}
