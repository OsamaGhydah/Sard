// Motor claim journey (Figma "Motor · Claims", mobile C1 → C3 + submitted).

export type ClaimCoverKey = 'motor_tpl' | 'motor_collision';

export type MotorPolicy = {
  policyNumber: string;
  vehicle: string; // "Toyota Hilux 2019"
  plateNumber: string;
  packageName: string;
  coverFrom: string; // dd/mm/yyyy
  coverTo: string;
  covers: ClaimCoverKey[];
};

export type ClaimCause = 'collision' | 'theft' | 'fire' | 'glass' | 'natural' | 'other';
export type ClaimResult = 'material' | 'bodily' | 'material_bodily' | 'total_loss';
export type DamagedParty = 'me' | 'other';
export type PartyType = 'individual' | 'government' | 'company';
export type DamageType = 'vehicle' | 'property' | 'bodily';
export type Liability = 'us' | 'shared' | 'others';

export type ClaimFile = { uri: string; name: string };

export type MotorClaimData = {
  // C1 · incident
  policyNumber?: string;
  dateChoice: 'today' | 'yesterday' | 'other';
  date: string; // dd/mm/yyyy
  time: string; // HH:mm
  cause?: ClaimCause;
  result?: ClaimResult;
  place: string;
  placeFromGps: boolean;
  policeReport: string;
  policeReportFile?: ClaimFile;
  damagePhotos: ClaimFile[];

  // C2 · parties and liability
  cover?: ClaimCoverKey;
  party?: DamagedParty;
  otherName: string;
  otherPhone: string;
  otherType: PartyType;
  showOtherInsurance: boolean;
  otherInsurer: string;
  otherPolicy: string;
  otherPolicyExpiry: string;
  otherNationality: string;
  damageTypes: DamageType[];
  liability?: Liability;
  sharePct: number; // company share when liability is shared

  // C3
  confirmed: boolean;
};
