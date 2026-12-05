import HttpClient from '@/shared/api/http';

export const getStatement = (payload: any) => {
  const httpClient = new HttpClient();

  return httpClient.PostBinary(
      `FinancialIntegration/GetCustomerStatement`,
    payload,
  );
};

