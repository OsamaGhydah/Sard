import type { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { EndorsementStatus, EndorsementType, EndReason, PlanKey, UsageKey } from '../types';

export const TYPE_META: Record<EndorsementType, { label: string; hint: string; note: string; icon: BrandIconName }> = {
  period: {
    label: 'Change policy period',
    hint: 'Extend or change the start and end dates',
    note: 'Premium difference by days',
    icon: 'calendar',
  },
  covers: {
    label: 'Change covers',
    hint: 'Plan, vehicle value or usage',
    note: 'May require vehicle photos',
    icon: 'shield',
  },
  end_early: {
    label: 'End policy early',
    hint: 'Vehicle sold, total loss, or insured elsewhere',
    note: 'Refund for the unused days',
    icon: 'ban',
  },
  vehicle: {
    label: 'Update vehicle info',
    hint: 'Colour, seats, body, fuel, engine capacity',
    note: 'Requires the vehicle registration',
    icon: 'car',
  },
};
export const TYPE_ORDER: EndorsementType[] = ['period', 'covers', 'end_early', 'vehicle'];

export const STATUS_META: Record<EndorsementStatus, { label: string; tone: 'success' | 'warning' | 'error' }> = {
  calculating: { label: 'Calculating', tone: 'warning' },
  underwriting: { label: 'Under underwriting', tone: 'warning' },
  awaiting_approval: { label: 'Awaiting your approval', tone: 'success' },
  issued: { label: 'Issued', tone: 'success' },
  rejected: { label: 'Offer rejected', tone: 'error' },
  cancelled: { label: 'Cancelled', tone: 'error' },
};

export const PLAN_META: Record<PlanKey, { label: string; hint: string; includes: string[] }> = {
  liability: {
    label: 'Liability',
    hint: 'Mandatory · damage to others',
    includes: ['Third-party civil liability', 'Defence and recourse'],
  },
  liability_plus: {
    label: 'Liability + theft and fire',
    hint: 'Others + theft and fire of the vehicle',
    includes: ['Third-party civil liability', 'Theft', 'Fire'],
  },
  comprehensive: {
    label: 'Comprehensive',
    hint: 'All risks, including damage to your vehicle',
    includes: ['Theft and fire', 'Vehicle damage', 'Glass breakage', 'Roadside assistance'],
  },
};
export const PLAN_ORDER: PlanKey[] = ['liability', 'liability_plus', 'comprehensive'];

export const USAGE_LABEL: Record<UsageKey, string> = {
  private: 'Private',
  commercial: 'Commercial / goods',
  taxi: 'Taxi',
  rental: 'Rental',
};

export const REASONS: { key: EndReason; label: string; proof: string }[] = [
  { key: 'sale', label: 'Vehicle sold', proof: 'Sale contract or ownership transfer certificate' },
  { key: 'total_loss', label: 'Total loss', proof: 'Expert report or police report' },
  { key: 'insured_elsewhere', label: 'Insured elsewhere', proof: 'Certificate from the new insurer' },
  { key: 'export', label: 'Export / destruction', proof: 'Export or destruction certificate' },
  { key: 'other', label: 'Other reason', proof: 'Any document supporting the request' },
];

const group = (n: number) => Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// "+ 4,850 MRU" (to pay) / "− 3,640 MRU" (refund).
export const signedMoney = (n: number) => `${n < 0 ? '−' : '+'} ${group(n)} MRU`;
export const plainMoney = (n: number) => `${group(n)} MRU`;
