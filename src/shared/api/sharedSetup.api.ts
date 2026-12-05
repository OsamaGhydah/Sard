import HttpClient from '@/shared/api/http';

const controllerPath = 'SharedSetupAPI';

export const getStatementOfAccounts = (payload: any) => {
  const httpClient = new HttpClient();

  return httpClient.Post(
    controllerPath + `/api/TPIntegration/GetStatementOfAccounts`,
    payload,
  );
};
