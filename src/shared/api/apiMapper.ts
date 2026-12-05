import { PoliciesTabs } from '@/shared/constants/PoliciesTabsEnum';
import { CultureId, DataSourcesIds } from '@/shared/config/env';
import HttpClient from '@/shared/api/http';
import { InvokeAPI } from '@/shared/api/apiInvokerController';
import { devLog } from '@/shared/utils/logger';

const controllerPath = 'ApiMapper';

const arCultureString = 'ar-sa'; // customize string for culture
const enCultureString = ''; // customize string for culture

export const loadDocuments = (
  payload: {
    dtmFromIssueDate: string;
    dtmToIssueDate: string;
    intCustomerId: string;
    intInsuranceClass: number | null;
    culture: string;
    pageNo: number;
    pageSize: number;
  },
  type: number,
) => {
  const httpClient = new HttpClient();

  if (type != PoliciesTabs.Medical)
    return httpClient.Post(
      controllerPath + '/api/General/LoadDocuments',
      payload,
    );

  return httpClient.Post(
    controllerPath + '/api/Medicals/LoadDocuments',
    payload,
  );
};

export const getCurrencies = () => {
  const httpClient = new HttpClient();
  return httpClient.Get(controllerPath + '/api/Shared/GetCurrenciesIciec');
};

export const loadTrafficClaim = async (
  customerId: any,
  ClassID: any,
  PolicyType: any,
) => {
  let res: any = await InvokeAPI(DataSourcesIds.GetCustomerClaims, {
    CUSTOMER_ID: customerId,
    LANG: CultureId,
  });

  let result: any;

  try {
    result = typeof res === 'string' ? JSON.parse(res) : res;

    if (typeof result === 'string') {
      result = JSON.parse(result);
    }
  } catch (e) {
    devLog('PARSE ERROR', e);
  }
  return result?.data;
};

export const loadLoggedInUserInfoByCrieteria = (
  national_Id: number,
  email: string,
  customerId?: number,
) => {
  const httpClient = new HttpClient();
  return httpClient.Get(
    controllerPath +
      `/api/CRM/LoadLoggedUserInfoByCrieteria?customerId=&leadId=&email=${email}&national_Id=${national_Id}`,
  );
};

export const retrieveQuotation = (leadId: number, quoteNumber: string) => {
  const httpClient = new HttpClient();
  return httpClient.Post(controllerPath + '/api/General/RetrieveQuotation', {
    segmentCode: quoteNumber,
    CustomerID: null,
    LeadID: leadId,
    culture: 'en-us', //Language To Be Changed ..
  });
};

export const generatePolicyReport = (payload: any) => {
  const httpClient = new HttpClient();
  return httpClient.Post(
    controllerPath + '/api/Shared/GeneratePolicyReport',
    payload,
  );
};
