// Static catalog for the issuance journey, taken from the Figma screens.
// Placeholder until the pricing / product API exists. Amounts are in MRU (أوقية).

import { Guarantee, Package, PackageId, Usage, UsageKey } from '../types';

export const CURRENCY = 'MRU';

export const USAGES: Usage[] = [
  { key: 'private', label: 'Private', hint: 'Everyday driving', icon: 'user_circle' },
  { key: 'commercial', label: 'Professional / Goods', hint: 'Business or trade use', icon: 'briefcase' },
  { key: 'taxi', label: 'Taxi', hint: 'Paid passenger transport', icon: 'car' },
  { key: 'rental', label: 'Rental', hint: 'Car rental agency', icon: 'credit_card' },
  { key: 'driving_school', label: 'Driving school', hint: 'Driving instruction', icon: 'student' },
];

// Base packages (private use). Other usages apply a multiplier below.
const BASE_PACKAGES: Package[] = [
  {
    id: 1,
    name: 'Liability',
    tagline: 'The legal minimum',
    includes: ['Third-party civil liability'],
    annualPremium: 5850,
    requiresPhotos: false,
  },
  {
    id: 2,
    name: 'Liability +',
    tagline: 'Liability + theft and fire',
    includes: ['Third-party civil liability', 'Defence and recourse', 'Theft and fire'],
    annualPremium: 11900,
    requiresPhotos: true,
    maxVehicleAge: 12,
  },
  {
    id: 3,
    name: 'Collision insurance',
    tagline: 'Repairs your vehicle after a collision',
    includes: ['Everything in Liability +', 'Collision damage', 'Glass and lights breakage'],
    annualPremium: 16400,
    requiresPhotos: true,
    maxVehicleAge: 8,
    mostPopular: true,
  },
  {
    id: 4,
    name: 'Comprehensive Premium',
    tagline: 'All risks on your vehicle',
    includes: ['Collision', 'All risks', 'Approved garage repairs'],
    annualPremium: 22900,
    requiresPhotos: true,
    maxVehicleAge: 4,
  },
];

const USAGE_MULTIPLIER: Record<UsageKey, number> = {
  private: 1,
  commercial: 1.25,
  taxi: 1.6,
  rental: 1.45,
  driving_school: 1.35,
};

// A5 · accepted insured value: an estimate of today's market value from the
// price when new and the vehicle's age, ±~40%. Rounded to 50,000.
export const insuredValueRange = (newValue: number, vehicleAge: number) => {
  const factor = Math.max(0.15, 1 - 0.079 * vehicleAge);
  const market = newValue * factor;
  const round = (n: number) => Math.round(n / 50000) * 50000;
  return { min: round(market * 0.62), max: round(market * 1.39) };
};

export const getPackagesForUsage = (usage: UsageKey): Package[] =>
  BASE_PACKAGES.map(p => ({
    ...p,
    annualPremium: Math.round((p.annualPremium * USAGE_MULTIPLIER[usage]) / 50) * 50,
  }));

export const getPackage = (usage: UsageKey, id?: PackageId) =>
  getPackagesForUsage(usage).find(p => p.id === id);

export const GUARANTEES: Guarantee[] = [
  {
    key: 'glass',
    code: 'BG',
    group: 'vehicle',
    name: 'Glass breakage',
    description: 'Front, rear and side windows.',
    deductibleLabel: 'You pay 10% of each claim',
    options: [15000, 40000, 70000],
    min: 15000,
    max: 70000,
    defaultAmount: 40000,
    ratePerUnit: 0.005,
  },
  {
    key: 'collision',
    code: 'DC',
    group: 'vehicle',
    name: 'Collision damage',
    description: 'Repairs your vehicle after a collision, even if you caused it.',
    deductibleLabel: 'You pay 5% of each claim',
    options: [100000, 300000, 500000],
    min: 10000,
    max: 500000,
    defaultAmount: 300000,
    ratePerUnit: 0.001,
  },
  {
    key: 'accessories',
    code: 'VA',
    group: 'vehicle',
    name: 'Accessories and equipment theft',
    description: 'Radio and equipment fitted in your vehicle.',
    deductibleLabel: 'You pay 10% of each claim',
    options: [10000, 20000, 30000],
    min: 10000,
    max: 30000,
    defaultAmount: 20000,
    ratePerUnit: 0.005,
  },
  {
    key: 'lights',
    code: 'FE',
    group: 'vehicle',
    name: 'Front and side lights',
    description: 'Replaces broken or stolen lights.',
    deductibleLabel: 'You pay 5% of each claim',
    options: [5000, 10000, 20000],
    min: 5000,
    max: 20000,
    defaultAmount: 10000,
    ratePerUnit: 0.01,
  },
  {
    key: 'driver',
    code: 'PC',
    group: 'people',
    name: 'Driver protection',
    description: 'Compensates you as a driver if injured in an accident.',
    deductibleLabel: 'No deductible',
    options: [100000, 250000, 500000],
    min: 50000,
    max: 500000,
    defaultAmount: 100000,
    ratePerUnit: 0.0005,
  },
  {
    key: 'passengers',
    code: 'PT',
    group: 'people',
    name: 'Passengers',
    description: 'Compensates your passengers if injured in an accident.',
    deductibleLabel: 'No deductible',
    options: [100000, 250000, 500000],
    min: 50000,
    max: 500000,
    defaultAmount: 100000,
    ratePerUnit: 0.001,
  },
];

// Packages 1–2 cover people only; 3–4 add the vehicle guarantees.
export const getGuaranteesForPackage = (id?: PackageId) =>
  GUARANTEES.filter(g => g.group === 'people' || (id ?? 0) >= 3);

export const PHOTO_SIDES = [
  { key: 'front', label: 'Front' },
  { key: 'back', label: 'Rear' },
  { key: 'right', label: 'Right side' },
  { key: 'left', label: 'Left side' },
] as const;

export const REQUIRED_DOCUMENTS = [
  { key: 'nationalId', label: 'National ID or residence card', hint: 'Both sides' },
  { key: 'driverLicense', label: "Main driver's licence", hint: 'Valid' },
  { key: 'vehicleRegistration', label: 'Vehicle registration', hint: 'Both sides' },
] as const;

// A4 · options for the editable vehicle fields (placeholder until a reference API).
export const VEHICLE_OPTIONS = {
  makeModel: [
    'Toyota Hilux',
    'Toyota Land Cruiser',
    'Toyota Corolla',
    'Hyundai Accent',
    'Hyundai Tucson',
    'Kia Sportage',
    'Nissan Navara',
    'Mercedes-Benz C-Class',
    'Peugeot 301',
    'Renault Logan',
  ],
  vehicleType: ['Private car', 'Pickup (light)', 'Van', 'Truck', 'Bus', 'Motorcycle'],
  fuel: ['Petrol', 'Diesel', 'Hybrid', 'Electric'],
  bodyType: ['Sedan', 'Hatchback', 'SUV', 'Single cab', 'Double cab', 'Van'],
  color: ['White', 'Black', 'Silver', 'Grey', 'Blue', 'Red', 'Beige', 'Green'],
};

export const formatAmount =(n: number) =>
  Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
