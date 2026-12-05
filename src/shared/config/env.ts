// export const externalPageLinks = {
//   PA:{
//     ar:'https://dcmstest611.solidarity.com.jo/personal-accident-ar' ,
//     en:'https://dcmstest611.solidarity.com.jo/en/personal-accident-en'
//   },
//   insurancesPrice:{
//     en:'https://dcmstest611.solidarity.com.jo/en/individual-products' ,
//     ar:'https://dcmstest611.solidarity.com.jo/%D8%A7%D9%84%D9%85%D9%86%D8%AA%D8%AC%D8%A7%D8%AA-%D8%A7%D9%84%D9%81%D8%B1%D8%AF%D9%8A%D8%A9'
//   }
// }
export const RunningMode = 'Development'; // Production , Development

export const externalPageLinks = {
  PA: {
    ar: 'https://solidarity.com.jo/personal-accident-ar',
    en: 'https://www.solidarity.com.jo/en/personal-accident-en',
  },
  insurancesPrice: {
    en: 'https://www.solidarity.com.jo/en/individual-products',
    ar: 'https://www.solidarity.com.jo/%D8%A7%D9%84%D9%85%D9%86%D8%AA%D8%AC%D8%A7%D8%AA-%D8%A7%D9%84%D9%81%D8%B1%D8%AF%D9%8A%D8%A9',
  },
};

export const IOS_APP_STORE_URL =
  'https://apps.apple.com/jo/app/solidarity-%D8%A7%D9%84%D8%A3%D9%88%D9%84%D9%89-%D9%84%D9%84%D8%AA%D8%A3%D9%85%D9%8A%D9%86/id1673745203';

export const ANDROID_PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.chaabi.app';

export const ANDROID_PACKAGE = 'com.chaabi.app';

// ....

export const CLOUD_BRANCH_URL =
  'https://app-eu.richcall.io/client?widget-code=010-MAIN';
export const CHATBOT_URL = 'https://api.whatsapp.com/send?phone=96265777555';
export const CustomerAuthorizedGroups = [];
export const ExternalRegisterationLink = '';
// 'https://www.aghatisweets.com/ar/%D8%B3%D9%8A%D8%A7%D8%B3%D8%A9-%D8%A7%D9%84%D8%AE%D8%B5%D9%88%D8%B5%D9%8A%D8%A9?mnuId=151';

export const isChatSupported: boolean = false;

export const enCultureId: number = 1;
export const enCultureCode = 'en';

export const enableCipherSecurity = false;
export const SecuredAPIs: string[] = ['Account', 'ApiInvoker/Invoke'];
export const ExecludedAPIs: string[] = [];

export const IntegrationPermission =
  '0f5d983d203189bbffc5f686d01f6680bc6a83718a515fe42639347efc92478e';

export const arCultureId: number = 2;
export const arCultureCode = 'ar';
export const CompanyId = 1;
export const SendCodeEmailTemplate = 'OTP email template';
export const SMSProvider = 7;

export const AppAndroidVersionKey = 'App_Android_version';
export const App_Android_version = '5'; // LIVE
// export const App_Android_version = 'TST-1'; // UAT

export const AppIOSVersionKey = 'App_IOS_version';
// export const App_IOS_version = 'TST-1';
export const App_IOS_version = '5';

//
export const SiteId = 1;
// export const SiteId = 2;
// export const SiteId = 3;
export let CultureId: number = 2;
export const PlatformSource = 3;
export const CartList = 1;
export const CartType = 1;

export const customerSupportNubmber = '01234567899';
// PRD_Solidarity

//
// LIVE
// export const BaseUrlSecondary = 'https://solidarity.com.jo/';
// export const BaseUrl = 'https://solidarity.com.jo/api/';

// UAT
export const BaseUrlSecondary = 'https://chaabi.eskadenia.com/';
export const BaseUrl = 'https://chaabi.eskadenia.com/api/';

export const BaseUrl_CHAT = '';
//

export const custmerPortalVariables = {
  intInsuranceClass: 11,
};

export const setCultureId = (selectedCultureId: number) => {
  CultureId = selectedCultureId;
};

export const ProductId = {
  // travel: 117,
  // MedicalInsuranceSeniors: 142,
  // MedicalInsuranceMedNet: 92,
  CRMKYC: 143,
};

export const productCode = {
  travel: 'travel',
  medical: 'medical',
  motor: 'motor',
};

export const reportCode = 'FICGPD0183';
export const medicalReportCode = 'MFICPD03';
export const mednetMedicalReportCode = 'MPD0035F';

export const newProductId = {
  newTravel: 4761,
  newMedical: 4762,
  // newMedicalMednet: 4772,
  newMedicalMednet: 4762,
  newMotor: 4766,
  newKYC: 4762,
  // TODO: replace with the real motor renewal product id once provided.
  motorRenewal: 4771,
};

// export const android_URL_Schema = 'https://solidarity.com.jo';
export const android_URL_Schema = 'https://dcmstest611.solidarity.com.jo';

// export const ios_URL_Schema = 'ttps://solidarity.com.jo';
export const ios_URL_Schema = 'https://dcmstest611.solidarity.com.jo';

type DataSourcesIdsType = {
  getLead: number;
  insertLead: number;
  CRMAttachments: number;
  GetCodesByMajorCode: number;
  GetProviders: number;
  GetAllAreas: number;
  AreaOfcity: number;
  GetSpecialists: number;
  GetProviderTypes: number;
  SearchProviderByCriteria: number;
  dtSearchProviderByNetwork: number;
  GetQuickPricing: number;
  LoadInterestTypes: number;
  CreateQuotation: number;
  GetNationalities: number;
  GetTravelDurations: number;
  UploadDocument: number;
  Upload_ID: number;
  GetVehicle: number;
  InsertPolicy: number;
  InsertMember: number;
  UpdateMember: number;
  LoadPolicyMembers: number;
  DeleteMember: number;
  CalculatePolicy: number;
  LoadCPPlansSenior: number;
  LoadCPPlansMednet: number;
  LoadPlanClasses: number;
  GetAgents: number;
  dtLoadMemberQuestionner: number;
  Policy_InsertMembersQuestionner: number;
  GENERATEPOLICYREPORT: number;
  GetCustomerClaims: number;
  GetCustomers: number;
  UpdateCustomer: number;
  GetQuotationBy: number;
  insertAgentCommission: number;
  scanDocument: number;
  VehicleAssessment: number;
  insertquotationwrapper: number;
  InsertPolicyCovers: number;
  LoadPolicyCovers: number;
  DeleteCoverPremium: number;
  GetCityInfo: number;
  // LoadCoverPremium: number;
  GetInterestCoverTypes: number;
  CALCULATEQUOTATION: number;
  LOADQUOTATION: number;
  InsertCoverPremiumByID: number;
  DoRenewalToQuotation: number;
  InsertPolicyFeesAmount: number;
  LoadPolicy: number;
  InsertDocumentDiscount: number;
  LoadQuotationInterest: number;
};

export const DataSourcesIds: DataSourcesIdsType = {
  getLead: 6,
  insertLead: 6,
  CRMAttachments: 85,
  GetCodesByMajorCode: 86,
  GetProviders: 15,
  GetAllAreas: 16,
  AreaOfcity: 17,
  GetSpecialists: 18,
  GetProviderTypes: 19,
  SearchProviderByCriteria: 20,
  dtSearchProviderByNetwork: 22,
  GetQuickPricing: 31,
  CreateQuotation: 34,
  LoadInterestTypes: 35,
  GetNationalities: 36,
  GetTravelDurations: 37,
  UploadDocument: 39,
  Upload_ID: 38,
  GetVehicle: 52,
  InsertPolicy: 50,
  InsertMember: 51,
  UpdateMember: 54,
  LoadPolicyMembers: 53,
  DeleteMember: 61,
  CalculatePolicy: 57,
  LoadCPPlansSenior: 46,
  LoadCPPlansMednet: 59,
  LoadPlanClasses: 47,
  GetAgents: 48,
  dtLoadMemberQuestionner: 55,
  Policy_InsertMembersQuestionner: 65,
  GENERATEPOLICYREPORT: 32,
  GetCustomerClaims: 67,
  GetCustomers: 68,
  UpdateCustomer: 69,
  GetQuotationBy: 72,
  insertAgentCommission: 58,
  scanDocument: 71,
  VehicleAssessment: 80,
  insertquotationwrapper: 81,
  InsertPolicyCovers: 82,
  LoadPolicyCovers: 83,
  DeleteCoverPremium: 84,
  // PRD. On UAT id 80 is mapped to a different endpoint, so this one has to be
  // switched together with BaseUrl above when pointing the app at UAT.
  GetCityInfo: 80,
  // GetCityInfo: 0, // UAT
  // LoadCoverPremium: 88,
  GetInterestCoverTypes: 89,
  CALCULATEQUOTATION: 45,
  // TODO: confirm the invoker id for LOADQUOTATION.
  LOADQUOTATION: 91,
  InsertCoverPremiumByID: 90,
  // Motor policy renewal journey.
  DoRenewalToQuotation: 92,
  InsertPolicyFeesAmount: 93,
  LoadPolicy: 94,
  InsertDocumentDiscount: 95,
  LoadQuotationInterest: 96,
};

type ObjectType = {
  approval: number;
  claim: number;
  batch: number;
  policy: number;
  member: number;
  endorsement: number;
  provider: number;
};
