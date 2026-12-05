import type { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { ClaimCause, ClaimCoverKey, ClaimResult, DamageType, Liability, PartyType } from '../types';

export const CAUSES: { key: ClaimCause; label: string; icon: BrandIconName }[] = [
  { key: 'collision', label: 'Collision', icon: 'car' },
  { key: 'theft', label: 'Theft', icon: 'lock' },
  { key: 'fire', label: 'Fire', icon: 'bolt' },
  { key: 'glass', label: 'Glass breakage', icon: 'alert_circle' },
  { key: 'natural', label: 'Natural disasters', icon: 'globe' },
  { key: 'other', label: 'Other cause', icon: 'help_circle' },
];

// Results offered for each cause (Figma: "linked to «Collision»").
export const RESULTS_BY_CAUSE: Record<ClaimCause, ClaimResult[]> = {
  collision: ['material', 'bodily', 'material_bodily', 'total_loss'],
  other: ['material', 'bodily', 'material_bodily', 'total_loss'],
  theft: ['material', 'total_loss'],
  fire: ['material', 'total_loss'],
  glass: ['material'],
  natural: ['material', 'total_loss'],
};

export const RESULT_LABEL: Record<ClaimResult, string> = {
  material: 'Material damage',
  bodily: 'Bodily injury',
  material_bodily: 'Material and bodily',
  total_loss: 'Total loss',
};

export const COVERS: { key: ClaimCoverKey; label: string; hint: string; icon: BrandIconName }[] = [
  { key: 'motor_tpl', label: 'Third-party civil liability', hint: 'Damage you caused to someone else', icon: 'shield' },
  { key: 'motor_collision', label: 'Vehicle damage (collision)', hint: 'Damage to your own vehicle', icon: 'car' },
];

export const PARTY_TYPES: { value: PartyType; label: string }[] = [
  { value: 'individual', label: 'Individual' },
  { value: 'government', label: 'Government' },
  { value: 'company', label: 'Company' },
];

export const DAMAGE_TYPES: { key: DamageType; label: string; icon: BrandIconName }[] = [
  { key: 'vehicle', label: 'Vehicle', icon: 'car' },
  { key: 'property', label: 'Property', icon: 'home' },
  { key: 'bodily', label: 'Bodily', icon: 'user_circle' },
];

export const LIABILITY_OPTIONS: { value: Liability; label: string }[] = [
  { value: 'us', label: 'On us' },
  { value: 'shared', label: 'Shared' },
  { value: 'others', label: 'On the other party' },
];
