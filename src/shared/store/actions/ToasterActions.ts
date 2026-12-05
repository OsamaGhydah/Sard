import HttpClient from '@/shared/api/http';
export const START_TOASTER = 'TOASTER/START_TOASTER';

export const InvokeDataSource = (dataSourceId: Number, payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post('ApiInvoker/Invoke/' + dataSourceId, payload);
};

//  export type BatchType = {

//     ACTUAL_TOTAL_CLAIMS:number
//     APPROVED_AMOUNT:number
//     APPROVED_AMOUNT_LC:number
//     BATCH_CATEGORY:null
//     BATCH_NO:number
//     BATCH_STATUS:number
//     BATCH_TYPE:number
//     BATCH_TYPE_DESC:null
//     BATCH_YEAR:number
//     CARRIER_NAME:null
//     CLAIMED_AMOUMNT_LC:number
//     CL_SYSDATE:null
//     CL_TRFTUI:null
//     CL_VATAMT:null
//     COPAYMENT_AMOUNT:number
//     COPAYMENT_AMOUNT_LC:number
//     CRG_BRN_ID:number
//     CRG_COM_ID:number
//     CRG_CUR_CODE:string
//     CreatedBy:string
//     CreationDate:string
//     DATE_FROM:string
//     DATE_TO:string
//     DEDUCTIBLE:number
//     DEDUCTIBLE_LC:number
//     DISCOUNT:number
//     DISCOUNT_LC:number
//     EXRATE:1
//     FCS_CST_ID:null
//     FEES_AMOUNT:null
//     FEES_AMOUNT_LC:null
//     GROSS_AMOUNT:number
//     GROSS_AMOUNT_LC:number
//     ID:number
//     MNT_PRV_ID:number
//     MST_CAR_ID:null
//     ModificationDate:string
//     ModifiedBy:string
//     NET_AMOUNT:number
//     NET_AMOUNT_LC:number
//     NOTES:null
//     OVERRIDE_STATUS_DESC:null
//     PAY_TO_PROVIDER:null
//     PAY_TO_TPA:null
//     POLICY_SEGMENT_CODE:null
//     PRD:null
//     PROVIDER_NAME:null
//     PRV_AMOUNT_TYPE:null
//     PRV_DEDUCTIBLE:number
//     PRV_DEDUCTIBLE_LC:number
//     PRV_DISCOUNT:number
//     PRV_DISCOUNT_LC:number
//     PRV_GROSS_AMOUNT:number
//     PRV_GROSS_AMOUNT_LC:number
//     PRV_NET_AMOUNT:number
//     PRV_NET_AMOUNT_LC:number
//     PRV_TOTAL_CLAIMS:number
//     PRV_VAT_AMOUNT:null
//     PRV_VAT_AMOUNT_LC:null
//     RECEIVED_BY:number
//     RECEIVED_BY_DESC:null
//     RECEIVED_DATE:string
//     RECOVERY_AMOUNT:number
//     RECOVERY_AMOUNT_LC:number
//     REFERENCE_DATE:string
//     REFERENCE_NO:null
//     REJECTED_AMOUNT:number
//     REJECTED_AMOUNT_LC:number
//     SEGMENT_CODE:string
//     SOURCE:string
//     STATUS_DATE:string
//     STATUS_DESC:null
//     TOTAL_CLAIMS:number
//     TOTAL_CONFIMRED_CLAIMS:number
//     TOTAL_DEDUCTIBLE:number
//     TOTAL_DEDUCTIBLE_LC:number

//  }

// export type ProvidersType = {
//   AREA:null
// AREA_CODE:null
// BENEFITS:null
// CCHI_STATUS:null
// CITY:string
// CITY_ID:number
// COLLECTION_TYPE:number
// COUNTRY:string
// EMAIL:string
// FAX:null
// FAX1:null
// FOLLOWUP_PERIOD:number
// GOOGLE_DISTANCE:number
// GOOGLE_LOCATION:string
// HOID:string
// ID:number
// MAIN_ADDRESS:string
// MAIN_PROVIDER:null
// MOBILE:string
// MOBILE2:string
// MODIFICATION_DATE:string
// NAME:string
// NAME2:string
// NOTES:null
// PHONE:string
// PHONE2:string
// PROVIDER_TYPE:number
// PROVIDER_TYPE_NAME:string
// R:number
// SEGMENT_CODE:string
// SPECIALIST_ID:number
// SPECIALIST_NAME:string
// START_DATE:string
// STATUS:number
// STATUS_DESC:string
// WEBSITE:null
// X_COORDINATES:number
// Y_COORDINATES:number
// }

// export type peLimits2Type = {
// APPROVALS_COUNT:number
// AVAILABLEEXTRABENEFITFORMS:null
// AVAILABLE_LIMIT:string
// BENEFIT_ID:number
// BENEFIT_LIMIT:string
// BENEFIT_TYPE:number
// BENFIT_NAME2:string
// BNF_NAME:string
// BNF_TYPE:string
// CASE_LIMIT:number
// CLAIMSFLAG:null
// CLAIMS_COUNT:number
// COPAYMENT:number
// DEDUCTABLE:number
// FORMS_PER_BENEFIT:null
// GENDER:number
// ID:number
// LIFE_LIMIT:number
// MARITAL_STATUS:number
// NOOFALLOWEDFORMS:null
// R:number
// TSC_NAME:string
// UTILIZATIONFLAG:null
// UTILIZED:string
// UTILIZEDEXTRABENEFITFORMS:number
// }
