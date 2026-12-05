import { arCultureId, CultureId } from '@/shared/config/env';

export type PolicyCoverItem = {
  id: number;
  coverTypeId: number;
  title: string;
  premium: number;
  currencyCode: string;
  isBasic: boolean;
  isAdded: boolean;
};

function toNumber(value: unknown): number {
  if (typeof value === 'number' && !Number.isNaN(value)) {
    return value;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toBool(value: unknown): boolean {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return value === 1;
  }
  const normalized = String(value ?? '').trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes';
}

export function extractPolicyCoverRows(res: unknown): Record<string, unknown>[] {
  if (res == null) {
    return [];
  }
  if (Array.isArray(res)) {
    return res as Record<string, unknown>[];
  }

  const root = res as Record<string, unknown>;
  const candidates = [
    root.Data,
    root.data,
    root.PolicyCovers,
    root.policyCovers,
    root.Covers,
    root.covers,
    root.Table1,
    (root.Odataset as Record<string, unknown> | undefined)?.Table1,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate as Record<string, unknown>[];
    }
  }

  return [];
}

export function mapPolicyCoverRow(row: Record<string, unknown>): PolicyCoverItem {
  const id = toNumber(
    row.ID ??
      row.Id ??
      row.id ??
      row.CoverPremId ??
      row.CoverPremiumId ??
      row.CoverPremID,
  );
  const coverTypeId = toNumber(
    row.CoverTypeId ??
      row.CoverTypeID ??
      row.CoverType ??
      row.coverTypeId ??
      row.CVTID,
  );
  const titleEn = String(
    row.CoverName ?? row.Name ?? row.Title ?? row.CoverTitle ?? '',
  ).trim();
  const titleAr = String(
    row.CoverName2 ?? row.Name2 ?? row.Title2 ?? row.CoverTitle2 ?? '',
  ).trim();
  const title =
    CultureId === arCultureId
      ? titleAr || titleEn || 'Coverage'
      : titleEn || titleAr || 'Coverage';
  const premium = toNumber(
    row.NetPremium ??
      row.PremiumAmount ??
      row.ManualPremium ??
      row.Premium ??
      row.Amount,
  );
  const currencyCode = String(
    row.CurrentCode ?? row.CurrencyCode ?? row.Currency ?? '',
  ).trim();
  const isBasic = toBool(row.IsBasic ?? row.isBasic);
  const isCanceled = toBool(row.IsCanceled ?? row.isCanceled);
  const addedValue =
    row.IsAdded ??
    row.isAdded ??
    row.IsActive ??
    row.isActive ??
    row.IsSelected;
  const isAdded =
    !isCanceled && (addedValue == null ? true : toBool(addedValue));

  return {
    id,
    coverTypeId,
    title,
    premium,
    currencyCode,
    isBasic,
    isAdded,
  };
}

export function mapPolicyCoversResponse(res: unknown): PolicyCoverItem[] {
  return extractPolicyCoverRows(res).map(mapPolicyCoverRow);
}

export function getIncludedCovers(covers: PolicyCoverItem[]): PolicyCoverItem[] {
  return covers.filter(cover => cover.isAdded);
}

/** GetInterestCoverTypes returns only ids and names — no premium, no flags. */
export type CoverTypeItem = {
  CoverTypeID: number;
  CoverTypeNAME: string;
  CoverTypeNAME2: string;
};

export function getCoverTypeTitle(cover: CoverTypeItem): string {
  return CultureId === arCultureId
    ? cover.CoverTypeNAME2 || cover.CoverTypeNAME
    : cover.CoverTypeNAME || cover.CoverTypeNAME2;
}
