import { MemberBreakdownItem } from '@/features/medical-mednet/types';

/** Normalizes InvokeDataSource response shapes to a row array. */
export function extractLoadPolicyMembersRows(res: unknown): Record<string, unknown>[] {
  if (res == null) {
    return [];
  }
  if (Array.isArray(res)) {
    return res as Record<string, unknown>[];
  }
  const r = res as Record<string, unknown>;
  if (Array.isArray(r.Data)) {
    return r.Data as Record<string, unknown>[];
  }
  if (Array.isArray(r.data)) {
    return r.data as Record<string, unknown>[];
  }
  const od = r.Odataset as Record<string, unknown> | undefined;
  if (od && Array.isArray(od.Table1)) {
    return od.Table1 as Record<string, unknown>[];
  }
  if (Array.isArray(r.Table1)) {
    return r.Table1 as Record<string, unknown>[];
  }
  return [];
}

function toNumber(v: unknown): number {
  if (typeof v === 'number' && !Number.isNaN(v)) {
    return v;
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function toOptionalAge(v: unknown): number | undefined {
  if (typeof v === 'number' && !Number.isNaN(v)) {
    return v;
  }
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/**
 * Maps a LoadPolicyMembers row (see API sample) to UI breakdown row.
 */
export function mapPolicyMemberRowToBreakdown(
  row: Record<string, unknown>,
): MemberBreakdownItem {
  const relationLabel = String(row.RelationName ?? '').trim();
  const rel = row.Relation;
  const role =
    relationLabel ||
    (rel === 1 || rel === '1' ? 'Self' : '') ||
    '—';

  return {
    name: String(row.Name ?? row.Name2 ?? '').trim() || '—',
    role,
    age: toOptionalAge(row.Age),
    class: String(row.ClassName ?? '').trim() || '—',
    price: toNumber(
      row.TOTAL_PREMIUM,
    ),
  };
}
