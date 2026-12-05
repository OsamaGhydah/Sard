export type OrderDetailsScreenParams = {
  orderId: string;
};

export type UseOrderDetailsPollingArgs = {
  orderId: string | undefined;
  pollingInterval?: number;
  maxAttempts?: number;
  successStatus?: number;
  failedStatus?: number;
};

export type UseOrderDetailsPollingReturn = {
  orderDetails: any | null;
  isLoading: boolean;
  isMaxAttemptsReached: boolean;
  error: Error | null;
};
