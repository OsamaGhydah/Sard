import { checkUserOptionValidations } from '@/shared/api/account.api';
import { InvokeAPI } from '@/shared/api/apiInvokerController';
import { RegisterTypeEnum } from '../components/RegisterType/RegisterType.types';
import { DataSourcesIds } from '@/shared/config/env';
import { devLog } from '@/shared/utils/logger';

// Check user in DCMS
export const checkUserInDCMS = async (value: string): Promise<boolean> => {
  try {
    const validationArray = [
      {
        Key: 'username',
        Value: value,
      },
    ];

    const userOptionValidation =
      await checkUserOptionValidations(validationArray);
    devLog(userOptionValidation, 'UserOpt_Res');

    // ✅ if success, user not in DCMS
    return false;
  } catch (err: any) {
    devLog(err?.response?.data?.message, 'Err ...');
    // ❌ user exists in DCMS
    return true;
  } finally {
    devLog('Finished DCMS check!');
  }
};

// Full Inquiry
export const userInqueryCRM = async (
  username: string,
  skipDCMSCheck: boolean = false,
  registerType: number = RegisterTypeEnum.Individual,
) => {
  // No CRM anymore we call directly Financial API to get user information;
  let isExistInDCMS = false;
  let isExistInCRM = false;

  // Step 1: DCMS validation
  if (!skipDCMSCheck) {
    isExistInDCMS = await checkUserInDCMS(username);
    if (isExistInDCMS) {
      // Go to login message & disable all fields
      return { isExistInDCMS, isExistInCRM, leadData: null };
    }
  }

  // Step 2: CRM Inquiry
  try {
    const isCorporate = registerType === RegisterTypeEnum.Corporate;

    // const payload = {
    //   ConvertToCustomer: false,
    //   IsInquiry: true,
    //   IsInquiryById: false,
    //   LeadObj: {
    //     ACCOUNT_TYPE: isCorporate ? 2 : 1,
    //     CRG_COM_ID: 1,
    //     CRM_BSE_ID: 1,
    //     NATIONAL_ID: isCorporate ? '' : username,
    //     COMMERCIAL_REG: isCorporate ? username : '',
    //     // ... rest of fields default/null
    //   },
    //   OpportunityId: null,
    // };

    const payload = {
      ID: '',
      IDs: '',
      CompanyId: 1,
      Name: '',
      Phone: '',
      Mobile: '',
      Email: '',
      CustomerNo: '',
      CST_SUP_FLAG: '',
      CustomerType: '',
      NationalId: username,
      CommercialName: '',
      Roles: '',
      PageNumber: 1,
      RowsSizePerPage: 1,
      LastSync: '',
    };

    const getLeadRes: any = await InvokeAPI(DataSourcesIds.GetCustomers, {
      SearchCriteria: JSON.stringify(payload),
    });

    if (getLeadRes?.IsError) {
      const message = getLeadRes?.ResponseMessage || 'Something went wrong';
      return {
        isExistInDCMS,
        isExistInCRM,
        leadData: null,
        errMessage: message,
      };
    }

    const leadData = getLeadRes?.Data?.length ? getLeadRes?.Data[0] : '';

    devLog(leadData, 'Lead Data ?!');

    isExistInCRM = !!leadData?.ID;

    return { isExistInDCMS, isExistInCRM, leadData };
  } catch (err) {
    devLog(err, 'Err ..');
    return { isExistInDCMS, isExistInCRM, leadData: null };
  }
};

// const payload = {
//   ConvertToCustomer: false,
//   IsInquiry: true,
//   IsInquiryById: false,
//   LeadObj: {
//     ACCOUNT_ID: null,
//     FCS_CST_ID: null,
//     ACCOUNT_NAME: '',
//     ACCOUNT_TYPE: 1,
//     COUNTRY: '',
//     CITY: null,
//     PHONE_NUMBER: '',
//     CRG_COM_ID: 1,
//     ADDRESS: '',
//     EMAIL: '',
//     CRM_BSE_ID: 1,
//     NATIONAL_ID: value,
//     BIRTH_DATE: '',
//     GENDER: null,
//     MARITAL_STATUS: null,
//     PASSPORT: '',
//     NATIONALITY: '',
//     COMMERCIAL_REG: '',
//     FIRST_NAME: '',
//     SECOND_NAME: '',
//     MIDDLE_NAME: '',
//     LAST_NAME: '',
//     MOBILE_NUMBER: '',
//     MOBILE_NUMBER2: '',
//     PREFIX: null,
//     POBOX: '',
//     BUILDING_NO: '',
//     FLOOR: '',
//     AREA: '',
//     STREET: '',
//     CURR_INS_EXP_DATE: '',
//     DISTRICT: '',
//     POSTAL_CODE: '',
//     BUS_ADR_CRG_CTY_CODE: null,
//     BUS_ADR_ADDITIONAL_CODE: '',
//     BUS_ADR_Education: null,
//     BUS_ADR_Profession: null,
//     NO_OF_EMPLOYEES: null,
//     CoreToken: '',
//     FAX: '',
//     PHONE_NUMBER2: '',
//     SEGMENT_CODE: '',
//     CREATED_BY: '',
//     IS_VIP: null,
//     ON_HOLD: 0,
//     BLACK_LIST: 0,
//     IS_LEGAL: 0,
//   },
//   OpportunityId: null,
// };

// #TEMP;
// Optional types
type RegistrationValues = {
  userName: any;
  dateOfBirth: any;
  mobileNo: any;
  email: any;
  fullName: any;
};
type Lead = Record<string, any>;

/* ---------------- helpers ---------------- */

function createLeadSkeleton(): Lead {
  return {
    ACCOUNT_ID: null,
    FCS_CST_ID: null,
    ACCOUNT_NAME: '',
    ACCOUNT_TYPE: 1,
    COUNTRY: '',
    CITY: null,
    PHONE_NUMBER: '',
    CRG_COM_ID: 1,
    ADDRESS: '',
    EMAIL: '',
    CRM_BSE_ID: 1,
    NATIONAL_ID: '',
    BIRTH_DATE: '',
    GENDER: null,
    MARITAL_STATUS: null,
    PASSPORT: '',
    NATIONALITY: '',
    COMMERCIAL_REG: '',
    FIRST_NAME: '',
    SECOND_NAME: '',
    MIDDLE_NAME: '',
    LAST_NAME: '',
    MOBILE_NUMBER: '',
    MOBILE_NUMBER2: '',
    PREFIX: null,
    POBOX: '',
    BUILDING_NO: '',
    FLOOR: '',
    AREA: '',
    STREET: '',
    CURR_INS_EXP_DATE: '',
    DISTRICT: '',
    POSTAL_CODE: '',
    BUS_ADR_CRG_CTY_CODE: null,
    BUS_ADR_ADDITIONAL_CODE: '',
    BUS_ADR_Education: null,
    BUS_ADR_Profession: null,
    NO_OF_EMPLOYEES: null,
    CoreToken: '',
    FAX: '',
    PHONE_NUMBER2: '',
    SEGMENT_CODE: '',
    CREATED_BY: '',
    IS_VIP: null,
    ON_HOLD: 0,
    BLACK_LIST: 0,
    IS_LEGAL: 0,
  };
}

function pick<T>(...vals: T[]): T {
  for (const v of vals) {
    if (v !== undefined && v !== null && String(v).trim() !== '') return v as T;
  }
  return vals[vals.length - 1] as T;
}

// Replicates your sample: with 3 parts "ahmad a a" → SECOND="a", MIDDLE="a", LAST="a"
function splitNameAsSample(name: string) {
  if (!name) return { first: '', second: '', middle: '', last: '' };
  const p = name.trim().split(/\s+/);
  if (p.length >= 4) {
    return {
      first: p[0] || '',
      second: p[1] || '',
      middle: p.slice(2, -1).join(' ') || '',
      last: p[p.length - 1] || '',
    };
  }
  if (p.length === 3) {
    return {
      first: p[0],
      second: p[1],
      middle: p[2], // duplicate last into middle (as in your sample)
      last: p[2],
    };
  }
  if (p.length === 2) {
    return { first: p[0], second: '', middle: '', last: p[1] };
  }
  return { first: p[0], second: '', middle: '', last: '' };
}

// -> returns DD/MM/YYYY
function normalizeDate(input: string): string {
  if (!input) return '';
  const onlyDate = String(input).trim().split(' ')[0];

  // YYYY-MM-DD -> DD/MM/YYYY
  const iso = onlyDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) {
    const [, y, m, d] = iso;
    return `${pad2(d)}/${pad2(m)}/${y}`;
  }

  // Slash dates: detect MM/DD vs DD/MM
  const slash = onlyDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slash) {
    const a = parseInt(slash[1], 10);
    const b = parseInt(slash[2], 10);
    const y = slash[3];

    let day: number, month: number;
    if (b > 12) {
      // clearly MM/DD/YYYY
      day = b;
      month = a;
    } else if (a > 12) {
      // clearly DD/MM/YYYY
      day = a;
      month = b;
    } else {
      // ambiguous -> prefer Jordan format (DD/MM/YYYY)
      day = a;
      month = b;
    }
    return `${pad2(day)}/${pad2(month)}/${y}`;
  }

  // Fallback
  const d = new Date(input);
  if (!isNaN(d.getTime())) {
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
  }
  return '';
}

const pad2 = (n: string | number) => String(n).padStart(2, '0');

/** ✅ Fixed: 9627xxxxxxxx → 07xxxxxxxx (slice(3), not slice(2)) */
function normalizeMobile(raw: string) {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return { local07: '', e164: '' };

  if (digits.startsWith('9627')) {
    return { local07: '0' + digits.slice(3), e164: digits };
  }
  if (digits.startsWith('07')) {
    return { local07: digits, e164: '962' + digits.slice(1) };
  }
  if (digits.startsWith('7') && digits.length === 9) {
    return { local07: '0' + digits, e164: '962' + digits };
  }
  return { local07: digits, e164: digits };
}

// const nullableIdFields = ['ACCOUNT_ID', 'CITY', 'BUS_ADR_CRG_CTY_CODE'];
const nullableIdFields = [
  'ACCOUNT_ID',
  'BUS_ADR_CRG_CTY_CODE',
  'BUS_ADR_Education',
  'BUS_ADR_Profession',
  'NO_OF_EMPLOYEES',
  'PER_INFO_JOB_TITLE',
];

// int? fields
const intFields = [
  'ACCOUNT_ID',
  'ACCOUNT_TYPE',
  'CRG_COM_ID',
  'CRM_BSE_ID',
  // 'GENDER',
  // 'PREFIX',
  // 'CITY',
  // 'MARITAL_STATUS',
  // 'BUS_ADR_CRG_CTY_CODE',
  // 'BUS_ADR_Education',
  // 'BUS_ADR_Profession',
  // 'NO_OF_EMPLOYEES',
  // 'PER_INFO_JOB_TITLE',
];

const intFlagFields = [
  'IS_VIP',
  'ON_HOLD',
  'BLACK_LIST',
  'IS_LEGAL',
  'TYPE_OF_RESIDENCE',
];

// bool? fields
const boolFields = [
  // 'IS_VIP',
  // 'ON_HOLD',
  // 'BLACK_LIST',
  // 'IS_LEGAL',
  // 'TYPE_OF_RESIDENCE',
];

const numericLikeFields = ['CITY', 'GENDER', 'PREFIX', 'MARITAL_STATUS'];

const FIRST_SCHEMA_KEYS = Object.keys(createLeadSkeleton()).sort();

function toIntFlag(v: any): number | null {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'number') return v === 0 ? 0 : 1;
  const s = String(v).trim().toLowerCase();
  if (s === 'true' || s === '1') return 1;
  if (s === 'false' || s === '0') return 0;
  return null;
}
