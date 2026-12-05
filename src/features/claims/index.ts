// Public API of the claims feature. Import from '@/features/claims' only.
export { default as ClaimDetailsScreen } from './screens/ClaimDetailsScreen';
export { default as TrackClaimsScreen } from './screens/TrackClaimsScreen';
export { default as NewClaimScreen } from './screens/NewClaimScreen';
export { addClaim, nextClaimNo } from './api/claimsMock.api';
export type { Claim } from './types';
