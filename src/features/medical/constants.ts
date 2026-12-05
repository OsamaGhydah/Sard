import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';

export const gender = [
  { name: translateKey('Male'), id: 1 },
  { name: translateKey('Female'), id: 2 },
];

export const maritalStatus = [
  { name: translateKey('Single'), id: 1 },
  { name: translateKey('Married'), id: 2 },
];

export const numberOfChildrenOptions = [
  { label: '0', value: '0' },
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '4', value: '4' },
  { label: '5', value: '5' },
  { label: '6', value: '6' },
  { label: '7', value: '7' },
  { label: '8', value: '8' },
];

export const relations = [
  { name: translateKey('Spouse'), id: 2 },
  { name: translateKey('Child'), id: 3 },
  // { name: translateKey('Parents'), id: 4 },
  // { name: translateKey('Others'), id: 5 },
  // { name: translateKey('Dependent'), id: 6 },
];

// ... For MedNet
// export const relations = [
//   { name: translateKey('Spouse'), id: 2 },
//   { name: translateKey('Child'), id: 3 },
//   { name: translateKey('Parents'), id: 4 },
//   { name: translateKey('Others'), id: 5 },
//   { name: translateKey('Dependent'), id: 6 },
// ];
