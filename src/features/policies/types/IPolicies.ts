// Common helpers
type IsoDateString = string;
type Nullable<T> = T | null;

export interface IPolicyItem {
  ProductName: string;
  mT_PLATE_NO: Nullable<string>;
  issueDate: IsoDateString;
  effectiveDate: IsoDateString;
  expiryDate: IsoDateString;
  accountedFor: 0 | 1;
  additionalInsured: Nullable<string>;
  openCoverType: number;
  classID: number;
  policyType: number;
  branchID: number;
  isClaimed: 0 | 1;
  companyID: number;
  insured: number;
  policyCollector: Nullable<string>;
  documentNo: number;
  segmentCode: Nullable<string>;
  documentID: number;
  printCount: number;
  isPosted: 0 | 1;
  isCalculated: Nullable<0 | 1>;
  isCancelled: Nullable<0 | 1>;
  documentType: number;
  plateNo: Nullable<string>;
  ID: number;

  // Duplicates / variants from backend with different casing
  SEGMENT_CODE: string;

  // Monetary fields
  suminsureD_LC: number;
  grosS_PREMIUM_LC: number;
  agT_COMM_AMT_LC: number;
  neT_PREMIUM_LC: number;

  suminsured: number;
  grosS_PREMIUM: number;
  agT_COMM_AMT: number;
  neT_PREMIUM: number;

  currency: string; // e.g. "JOD"

  // Dates (uppercase variants)
  EFFECTIVE_DATE: IsoDateString;
  EXPIRY_DATE: IsoDateString;
  issuE_DATE: IsoDateString;

  createD_BY: string;
  IS_POSTED: string;
  customerS_NAME: string;
  clasS_TYPE: string;
  businesS_TYPE: string;
  policY_TYPES: string;
  clasS_ID: number;
  policY_TYPE_ID: number;
  claimS_COUNT: number;
  endorsmenT_COUNT: number;
  iS_CANCELLED: Nullable<0 | 1>;
  renewaL_STATUS: Nullable<string>;
  renewalStatus: Nullable<string>;
  lasT_RENEWED_QOUT: Nullable<string>;
  lasT_RENEWED_QOUT_ID: Nullable<number>;
  totaL_RECORDS: number;
  rn: number;
  status: boolean;
  plaN_NAME: Nullable<string>;
  planid: number;
  applicanT_NAME: Nullable<string>;
  validforRenewal: boolean;
  validforCanecl: boolean;
  validationMessage: Nullable<string>;
  isBlackListedCustomer: boolean;
  hasOutBalance: boolean;
}
