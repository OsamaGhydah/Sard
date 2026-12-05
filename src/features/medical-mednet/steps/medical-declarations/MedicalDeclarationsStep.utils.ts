import { MedicalQuotation } from '@/features/medical-mednet/types';

export function resolveMedicalQuestionnairePolicyId(
  d: MedicalQuotation | undefined,
): string | number | null {
  if (!d) return null;
  return d.insertPolicyRes?.PolicyID ?? d.PolicyID ?? null;
}

export function resolveMedicalQuestionnairePrimaryMemberRow(
  d: MedicalQuotation | undefined,
): Record<string, any> | null {
  if (!d) return null;
  const fromInsert = d.insertMemberRes?.oMember;
  if (fromInsert) return fromInsert as Record<string, any>;
  const rows = d.apiPolicyMembers;
  if (!Array.isArray(rows)) return null;
  const primary = rows.find((r: any) => Number(r?.Relation) === 1);
  return (primary as Record<string, any>) ?? null;
}

export function resolveMedicalQuestionnaireMemberId(
  d: MedicalQuotation | undefined,
): string | number | null {
  const row = resolveMedicalQuestionnairePrimaryMemberRow(d);
  if (!row) return null;
  const id = row.MPD_MBR_ID;
  null;
  return id ?? null;
}
