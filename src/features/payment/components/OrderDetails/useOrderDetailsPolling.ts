import { useCallback, useEffect, useRef, useState } from 'react';
import { GetOrderDetailsAPI } from '@/shared/api/apiInvokerController';
import type {
  UseOrderDetailsPollingArgs,
  UseOrderDetailsPollingReturn,
} from '@/features/payment/components/OrderDetails/OrderDetails.types';

const DEFAULT_POLLING_INTERVAL = 5000;
const DEFAULT_MAX_ATTEMPTS = 30;
const DEFAULT_SUCCESS_STATUS = 30;
const PAYMENT_FAILED_STATUS = 35;

export const useOrderDetailsPolling = ({
  orderId,
  pollingInterval = DEFAULT_POLLING_INTERVAL,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  successStatus = DEFAULT_SUCCESS_STATUS,
  failedStatus = PAYMENT_FAILED_STATUS,
}: UseOrderDetailsPollingArgs): UseOrderDetailsPollingReturn => {
  const [orderDetails, setOrderDetails] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMaxAttemptsReached, setIsMaxAttemptsReached] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const attemptsRef = useRef(0);
  const intervalIdRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearPolling = useCallback(() => {
    if (intervalIdRef.current) {
      clearInterval(intervalIdRef.current);
      intervalIdRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!orderId) {
      setIsLoading(false);
      return;
    }

    const poll = async () => {
      try {
        attemptsRef.current += 1;
        const result: any = await GetOrderDetailsAPI(orderId);

        setOrderDetails(result ?? null);
        setIsLoading(false);

        if (result?.orderStatus === successStatus) {
          clearPolling();
          return;
        }

        if (
          attemptsRef.current >= maxAttempts ||
          result?.orderStatus === failedStatus
        ) {
          clearPolling();
          setIsMaxAttemptsReached(true);
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error(String(err)));
        if (attemptsRef.current >= maxAttempts) {
          clearPolling();
          setIsLoading(false);
          setIsMaxAttemptsReached(true);
        }
      }
    };

    intervalIdRef.current = setInterval(poll, pollingInterval);
    poll();

    return () => clearPolling();
  }, [orderId, pollingInterval, maxAttempts, successStatus, clearPolling]);

  return {
    orderDetails,
    isLoading,
    isMaxAttemptsReached,
    error,
  };
};
