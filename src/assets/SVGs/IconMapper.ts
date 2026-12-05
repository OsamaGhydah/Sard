import React from 'react';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';

// FormBuilder icons from the brand asset pack.
const UserCircleIcon = (props: { size: number; color: string }) =>
  React.createElement(BrandIcon, { name: 'user_circle', ...props });
const BrandLockIcon = (props: { size: number; color: string }) =>
  React.createElement(BrandIcon, { name: 'lock', ...props });
const BrandLockOpenIcon = (props: { size: number; color: string }) =>
  React.createElement(BrandIcon, { name: 'lock_open', ...props });

export const IconRoutes = {
  testIcon: 'testIcon',
  EyeSlashIcon: 'EyeSlashIcon',
  EyeIcon: 'EyeIcon',
  UserIcon: 'UserIcon',
  EmailIcon: 'EmailIcon',
  CameraIcon: 'CameraIcon',
  TrackClaimsIcon: 'TrackClaimsIcon',
  SOAIcon: 'SOAIcon',
  QuoteRetrievalIcon: 'QuoteRetrievalIcon',
  PhoneIcon: 'PhoneIcon',
  ClaimsIcon: 'ClaimsIcon',
  StatementIcon: 'StatementIcon',
  PoliciesIcon: 'PoliciesIcon',
  MedicialIcon: 'MedicialIcon',
  HealthmateIcon: 'HealthmateIcon',
  CrmIcon: 'CrmIcon',
  ChatbotIcon: 'ChatbotIcon',
  VideoIcon: 'VideoIcon',
  UserIdIcon:'UserIdIcon',
  PlaneIcon:'PlaneIcon',
  MedicalIcon:'MedicalIcon',
  MednetIcon: 'MednetIcon',
  PriceTagIcon: 'PriceTagIcon',
  PersonalAccidentIcon: 'PersonalAccidentIcon',
  UserCircleIcon: 'UserCircleIcon',
  BrandLockIcon: 'BrandLockIcon',
  BrandLockOpenIcon: 'BrandLockOpenIcon',
} as const;

export const Icons: Record<
  keyof typeof IconRoutes,
  React.LazyExoticComponent<React.ComponentType<any>>
> = {
  UserIdIcon:require('@/assets/SVGs/UserIdIcon').default,
  testIcon: require('@/assets/SVGs/CameraIcon').default,
  EyeSlashIcon: require('@/assets/SVGs/EyeSlashIcon').default,
  EyeIcon: require('@/assets/SVGs/EyeIcon').default,
  UserIcon: require('@/assets/SVGs/UserIcon').default,
  EmailIcon: require('@/assets/SVGs/EmailIcon').default,
  CameraIcon: require('@/assets/SVGs/CameraIcon').default,
  TrackClaimsIcon: require('@/assets/SVGs/TrackClaimsIcon').default,
  SOAIcon: require('@/assets/SVGs/SOAIcon').default,
  QuoteRetrievalIcon: require('@/assets/SVGs/QuoteRetrievalIcon').default,
  PhoneIcon: require('@/assets/SVGs/PhoneIcon').default,
  ClaimsIcon: require('@/assets/SVGs/ClaimsIcon').default,
  StatementIcon: require('@/assets/SVGs/StatementIcon').default,
  PoliciesIcon: require('@/assets/SVGs/PoliciesIcon').default,
  MedicialIcon: require('@/assets/SVGs/MedicialIcon').default,
  HealthmateIcon: require('@/assets/SVGs/HealthmateIcon').default,
  CrmIcon: require('@/assets/SVGs/CrmIcon').default,
  ChatbotIcon: require('@/assets/SVGs/ChatbotIcon').default,
  VideoIcon: require('@/assets/SVGs/VideoIcon').default,
  PlaneIcon: require('@/assets/SVGs/PlaneIcon').default,
  MedicalIcon: require('@/assets/SVGs/MedicalIcon').default,
  MednetIcon: require('@/assets/SVGs/MednetIcon').default,
  PriceTagIcon: require('@/assets/SVGs/PriceTagIcon').default,
  PersonalAccidentIcon: require('@/assets/SVGs/PersonalAccidentIcon').default,
  UserCircleIcon: UserCircleIcon as any,
  BrandLockIcon: BrandLockIcon as any,
  BrandLockOpenIcon: BrandLockOpenIcon as any,
};
