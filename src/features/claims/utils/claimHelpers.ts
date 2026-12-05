import type { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { brandColors } from '@/shared/theme/brandTokens';
import { CLAIMS_TEST_DATA } from '@/testData';
import type { ClaimStatus } from '@/features/claims/types';

export const STATUS_META: Record<
  ClaimStatus,
  { label: string; fg: string; bg: string }
> = {
  review: { label: 'Under review', fg: '#B26A00', bg: '#FFF3DF' },
  missingDocs: { label: 'Missing documents', fg: brandColors.warning, bg: brandColors.warningBg },
  paid: { label: 'Paid', fg: brandColors.successDark, bg: '#E6F5EF' },
  rejected: { label: 'Rejected', fg: brandColors.errorDark, bg: '#FBEAE9' },
};

// Cover label / icon for any claim (also covers not on the current policy).
const EXTRA_COVERS: Record<string, { label: string; icon: BrandIconName }> = {
  cancellation: { label: 'Trip cancellation', icon: 'ban' },
  motor_tpl: { label: 'Third-party civil liability', icon: 'shield' },
  motor_collision: { label: 'Vehicle damage (collision)', icon: 'car' },
};

export const coverOf = (id: string) => {
  const c = CLAIMS_TEST_DATA.policy.covers.find(x => x.id === id);
  return c ? { label: c.label, icon: c.icon } : EXTRA_COVERS[id] ?? { label: id, icon: 'file_text' as BrandIconName };
};

export const formatAmount = (n: number) =>
  Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const money = (n: number) => `${formatAmount(n)} ${CLAIMS_TEST_DATA.currency}`;

export const parseDate = (s?: string): Date | null => {
  const m = s?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])) : null;
};

const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
export const formatDate = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
export const shortDate = (s: string) => s.slice(0, 5).replace(/^0/, '').replace('/0', '/');

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
