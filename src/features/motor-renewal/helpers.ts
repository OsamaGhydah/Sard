import { formatDate } from '@/shared/utils/helpers';
import { EMPTY_VALUE } from '@/features/motor-renewal/constants';

/** Renders any backend value, falling back to a safe placeholder. */
export const safeValue = (
  value: string | number | null | undefined,
): string => {
  if (value === null || value === undefined) return EMPTY_VALUE;
  const text = String(value).trim();
  return text === '' ? EMPTY_VALUE : text;
};

/** Formats an ISO date the same way as the rest of the application. */
export const safeDate = (
  value: string | number | null | undefined,
): string => {
  if (value === null || value === undefined || value === '') return EMPTY_VALUE;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return EMPTY_VALUE;
  const formatted = formatDate(date);
  return formatted === 'Invalid Date' ? EMPTY_VALUE : formatted;
};

/** Formats a premium with 3 decimals, matching the JOD convention. */
export const safeAmount = (
  value: string | number | null | undefined,
): string => {
  if (value === null || value === undefined || value === '') return EMPTY_VALUE;
  const amount = Number(value);
  return Number.isNaN(amount) ? EMPTY_VALUE : amount.toFixed(3);
};

/**
 * The cart endpoint returns the id as a quoted JSON string (`"\"10676\""`),
 * so it has to be unwrapped before it can be used.
 */
export const parseCartId = (response: unknown): string | undefined => {
  const root = response as { content?: unknown } | null | undefined;
  const raw =
    root && typeof root === 'object' && 'content' in root ? root.content : root;

  if (raw == null) return undefined;

  let text = String(raw).trim();
  if (text.startsWith('"') && text.endsWith('"')) {
    try {
      text = String(JSON.parse(text));
    } catch {
      text = text.slice(1, -1);
    }
  }
  return text === '' ? undefined : text;
};

/**
 * Reads the first key that is actually present on any of the given sources.
 *
 * The invoker returns motor fields under inconsistent casing (`chasE_NUM`,
 * `CHASE_NUM`, `chassisNumber`), exactly as handled in the new-motor journey,
 * so every field is looked up through a list of candidate keys.
 */
export const pickField = (
  sources: Array<Record<string, unknown> | null | undefined>,
  keys: string[],
): string | number | undefined => {
  for (const source of sources) {
    if (!source || typeof source !== 'object') continue;
    for (const key of keys) {
      const value = (source as Record<string, unknown>)[key];
      if (value === null || value === undefined) continue;
      if (typeof value !== 'string' && typeof value !== 'number') continue;
      if (typeof value === 'string' && value.trim() === '') continue;
      return value;
    }
  }
  return undefined;
};

/**
 * Cart additionalDetails for the renewal: the whole journey state (like the
 * motor journey stores it) plus the renewal keys, so updating the cart never
 * drops earlier data. Selected files are left out (base64 content is huge;
 * crmAttachments already records what was uploaded).
 */
export const buildRenewalCartInfo = (
  additionalDetails: Record<string, any>,
  extras: Record<string, any>,
): string => {
  const { kycDocuments: _files, ...journeyData } = additionalDetails ?? {};
  return JSON.stringify({ ...journeyData, ...extras });
};
