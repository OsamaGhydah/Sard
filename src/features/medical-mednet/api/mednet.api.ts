import { InvokeDataSource } from '@/shared/store/actions/IntegrationActions';
import { DataSourcesIds } from '@/shared/config/env';
import {
  formatHijriDateISO,
  getAgeFromDateOfBirthString,
} from '@/shared/utils/helpers';
import {
  PolicyMember,
  MemberBreakdownItem,
} from '@/features/medical-mednet/types';
import {
  extractLoadPolicyMembersRows,
  mapPolicyMemberRowToBreakdown,
} from '@/features/medical-mednet/steps/prices-and-benefits/LoadPolicyMembers.utils';
// import { classes } from '@/features/medical-mednet/constants';

// ---------------------------------------------------------------------------
//  Raw API row type (LoadPolicyMembers response shape)
// ---------------------------------------------------------------------------

export interface ApiPolicyMemberRow {
  PolicyMemberID: number;
  MPD_MBR_ID: number;
  MEMBER_NO: number;
  PolicyID: number;
  Name: string;
  Name2: string;
  GenderName: string;
  Gender: number;
  MartialStatusName: string;
  MartialStatus: number;
  BirthDate: string;
  ClassName: string;
  ClassID: number;
  NationalNo: string;
  RelationName: string;
  Relation: number;
  Age: number;
  Height: string | null;
  Weight: string | null;
  TOTAL_PREMIUM: number;
  GROSS_PREMIUM: number;
  NET_PREMIUM: number;
  RelatedMemberID: number | null;
  FCS_CST_ID: string | null;
  NationalityName: string;
  OriginalPolicyID: number | null;
  SponserNo: string | null;
  SponserName: string | null;
  Email: string | null;
  MobileNo: string | null;
  PhoneNo: string | null;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
//  Value-mapping helpers  (display label ↔ API numeric / ID value)
// ---------------------------------------------------------------------------

const RELATION_NAME_TO_ID: Record<string, number> = {
  Self: 1,
  Spouse: 2,
  Child: 3,
  Other: 4,
};

const GENDER_NAME_TO_ID: Record<string, string> = {
  Male: '1',
  Female: '2',
};

const MARITAL_NAME_TO_ID: Record<string, string> = {
  Single: '1',
  Married: '2',
};

export const relationNameToId = (name: string): number =>
  RELATION_NAME_TO_ID[name] ?? 3;

export const genderNameToId = (name: string): string =>
  GENDER_NAME_TO_ID[name] ?? name;

export const maritalStatusNameToId = (name: string): string =>
  MARITAL_NAME_TO_ID[name] ?? name;

// export const classNameToId = (name: string): string => {
//   const match = classes.find(c => c.Name === name);
//   return match?.ClassID ?? name;
// };

// ---------------------------------------------------------------------------
//  Mapping:  API row  →  UI PolicyMember
// ---------------------------------------------------------------------------

export function mapApiRowToPolicyMember(row: ApiPolicyMemberRow): PolicyMember {
  const anyRow = row as any;
  const rawHeight =
    anyRow?.Height ??
    anyRow?.HEIGHT ??
    anyRow?.height ??
    anyRow?.Hieght ??
    null;
  const rawWeight =
    anyRow?.Weight ??
    anyRow?.WEIGHT ??
    anyRow?.weight ??
    anyRow?.Wieght ??
    null;

  return {
    id: String(row.PolicyMemberID),
    fullName: (row.Name || row.Name2 || '').trim(),
    gender: row.GenderName || '',
    maritalStatus: row.MartialStatusName || '',
    dateOfBirth: row.BirthDate || '',
    class: row.ClassName || '',
    nationalId: row.NationalNo || '',
    relation: row.RelationName || (row.Relation === 1 ? 'Self' : ''),
    height: rawHeight == null ? '' : String(rawHeight),
    weight: rawWeight == null ? '' : String(rawWeight),
    age: typeof row.Age === 'number' ? row.Age : undefined,
    isPrimary: row.Relation === 1,
  };
}

export function mapApiRowsToMembers(
  rows: ApiPolicyMemberRow[],
): PolicyMember[] {
  return rows.map(mapApiRowToPolicyMember);
}

// ---------------------------------------------------------------------------
//  Pricing derivation from API rows  (used by PolicyMembersStep & Prices)
// ---------------------------------------------------------------------------

export function buildPricingFromApiRows(rows: ApiPolicyMemberRow[]): {
  memberBreakdown: MemberBreakdownItem[];
  totalPremium: number;
} {
  const breakdown = (rows as Record<string, unknown>[]).map(
    mapPolicyMemberRowToBreakdown,
  );
  const MILLS_FACTOR = 1000;
  const totalPremiumMills = breakdown.reduce(
    (sum, m) => sum + Math.round((Number(m.price) || 0) * MILLS_FACTOR),
    0,
  );
  const totalPremium = totalPremiumMills / MILLS_FACTOR;
  return { memberBreakdown: breakdown, totalPremium };
}

// ---------------------------------------------------------------------------
//  LoadPolicyMembers
// ---------------------------------------------------------------------------

export async function loadPolicyMembers(
  policyId: string | number,
): Promise<ApiPolicyMemberRow[]> {
  const res = await InvokeDataSource(DataSourcesIds.LoadPolicyMembers, {
    PolicyId: policyId,
    Username: null,
    PageSize: '1000',
    PageNumber: '1',
    lang: '1',
    MPD_PLC_ID_ORIGIN: null,
  });
  return extractLoadPolicyMembersRows(res) as ApiPolicyMemberRow[];
}

// ---------------------------------------------------------------------------
//  InsertMember  (shared by PlanDetailsStep & PolicyMembersStep)
// ---------------------------------------------------------------------------

export interface InsertMemberParams {
  fullName: string;
  nationalId: string;
  gender: string;
  dateOfBirth: string;
  relation: number | string;
  maritalStatus: string;
  classId: string;
  policyId: string | number;
  height?: string;
  weight?: string;
  relatedMemberNo?: number | null;
  fcsCustomerId?: string;
  nationalityName?: string;
  countryCode?: string;
  CreationDate: Date;
  ModificationDate: Date;
  ReferenceDate?: Date;
  IssueDate?: Date;
  EffectiveDate: Date | string;
  ReceviedDate?: Date;
  ExpiryDate: Date;
  mobileNo?: string | null;
  email?: string | null;
}

export async function insertPolicyMember(params: InsertMemberParams) {
  const today = new Date();
  const expiryDate = new Date(today);
  expiryDate.setFullYear(expiryDate.getFullYear() + 1);
  expiryDate.setDate(expiryDate.getDate() - 1);

  const hijriBirthDate = params.dateOfBirth
    ? formatHijriDateISO(params.dateOfBirth)
    : '';

  const payload: Record<string, any> = {
    Email: null,
    MobileNo: null,
    ClassName: null,
    PassportNo: null,
    SponserNo: null,
    SponserName: null,
    Declarations: null,
    Notes: null,
    OriginalPolicyID: null,
    Relation: params.relation,
    MartialStatus: params.maritalStatus,
    NationalNo: params.nationalId,
    staffno: params.nationalId,
    ModifiedBy: 'ONLINE',
    CreatedBy: 'ONLINE',
    Gender: params.gender,
    Name: params.fullName,
    Name2: params.fullName,
    BirthDate: params.dateOfBirth,
    EffectiveDate: today,
    NoticePeriod: today,
    IDENTITY_ISSUE_DATE: today,
    CreationDate: today,
    StartDate: today,
    ModificationDate: today,
    IDENTITY_EXPIRY_DATE: expiryDate,
    ExpiryDate: expiryDate,
    ClassID: params.classId,
    Age: getAgeFromDateOfBirthString(params.dateOfBirth),
    PolicyID: params.policyId,
    FCS_CST_ID: params.fcsCustomerId ?? '95617',
    Salary: '0',
    BankCurrency: 'JOD',
    NationalityName: params.nationalityName ?? 'JO',
    CountryCode: params.countryCode ?? 'JO',
    HealthDeclarationRecevied: '0',
    Height: params.height || '',
    Weight: params.weight || '',
    HijriBirthDate: hijriBirthDate,
  };

  if (params.relatedMemberNo != null) {
    payload.RelatedMemberID = params.relatedMemberNo;
  }

  return InvokeDataSource(DataSourcesIds.InsertMember, payload);
}

// ---------------------------------------------------------------------------
//  UpdateMember  (shared by PlanDetailsStep & PolicyMembersStep)
// ---------------------------------------------------------------------------

export interface UpdateMemberParams {
  fullName: string;
  nationalId: string;
  gender: string;
  dateOfBirth: string;
  maritalStatus: string;
  classId: string;
  policyId: string | number;
  previousRow: ApiPolicyMemberRow;
  height?: string;
  weight?: string;
  email?: string | null;
  mobileNo?: string | null;
}

export async function updatePolicyMember(params: UpdateMemberParams) {
  const today = new Date();
  const expiryDate = new Date(today);
  expiryDate.setFullYear(expiryDate.getFullYear() + 1);
  expiryDate.setDate(expiryDate.getDate() - 1);

  const hijriBirthDate = params.dateOfBirth
    ? formatHijriDateISO(params.dateOfBirth)
    : '';

  const prev = params.previousRow;

  const payload = {
    Email: params.email ?? prev.Email ?? null,
    MobileNo: params.mobileNo ?? prev.MobileNo ?? null,
    Relation: prev.Relation,
    MartialStatus: params.maritalStatus,
    ModificationDate: today,
    ClassName: prev.ClassName || '',
    NationalNo: params.nationalId,
    staffno: params.nationalId,
    OriginalPolicyID: prev.OriginalPolicyID || null,
    StartDate: today,
    ModifiedBy: 'ONLINE',
    Gender: params.gender,
    Name2: params.fullName,
    CreatedBy: 'ONLINE',
    Name: params.fullName,
    BirthDate: params.dateOfBirth,
    EffectiveDate: today,
    ClassID: params.classId,
    Height: params.height || '',
    Weight: params.weight || '',
    Age: getAgeFromDateOfBirthString(params.dateOfBirth),
    PolicyID: params.policyId,
    FCS_CST_ID: prev.FCS_CST_ID,
    IDENTITY_EXPIRY_DATE: expiryDate,
    BankCurrency: 'JOD',
    NoticePeriod: today,
    Salary: '0',
    IDENTITY_ISSUE_DATE: today,
    CreationDate: today,
    NationalityName: prev.NationalityName,
    PassportNo: null,
    SponserNo: prev.SponserNo,
    SponserName: prev.SponserName,
    Declarations: null,
    Notes: null,
    ExpiryDate: expiryDate,
    HealthDeclarationRecevied: '0',
    CountryCode: 'JO',
    HijriBirthDate: hijriBirthDate,
    MPD_MBR_ID: prev.MPD_MBR_ID,
    PolicyMemberID: prev.PolicyMemberID,
    LOADING_AMT: 0,
    LOADING_AMT_LC: 0,
    LOADING_PREM_LC: 0,
  };

  return InvokeDataSource(DataSourcesIds.UpdateMember, payload);
}
