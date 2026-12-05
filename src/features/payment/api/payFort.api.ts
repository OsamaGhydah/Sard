import HttpClient from '@/shared/api/http';


export const generateSDK_Token = (payload: generateTokenType) => {
  const httpClient = new HttpClient();

  return httpClient.Post(`PayFort/PayFortTransactionMobile`, payload);
};
