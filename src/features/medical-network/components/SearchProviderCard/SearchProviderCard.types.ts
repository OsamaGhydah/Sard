
export type ClaimCardPropsType = {
    data: Provider;
};



type Provider = {
  ID: number;
  NAME1: string;
  NAME: string;
  SEGMENT_CODE: string;
  MAIN_PROVIDER: string | null;
  PROVIDER_TYPE_NAME: string;
  PROVIDER_TYPE_NAME2: string;
  SPECIALIST_NAME: string;
  SPECIALIST_NAME2: string;
  FAX: string;
  PHONE: string;
  COLLECTION_TYPE: number;
  FOLLOWUP_PERIOD: string | null;
  STATUS: number;
  HOID: string;
  MODIFICATION_DATE: string; // ISO date string
  STATUS_DESC: string;
  PROVIDER_TYPE: number;
  BENEFITS: string | null;
  START_DATE: string; // ISO date string
  END_DATE: string; // ISO date string
  PROVIDER_CLASSIFICATION: string | null;
  CCHI_STATUS: string | null;
  PROVIDER_CLASSIFICATION_NAME: string | null;
  PHONE2: string;
  MOBILE: string;
  MOBILE2: string;
  FAX1: string;
  EMAIL: string;
  GOOGLE_LOCATION: string; // "lat,long"
  CITY: string;
  AREA: string;
  CITY_AR: string;
  AREA_AR: string;
  R: number;
};
