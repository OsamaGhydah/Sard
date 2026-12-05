import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

// Shared sizes for the Home sections.
export const HOME_RADIUS = widthPercentage(4);
export const HOME_TILE = widthPercentage(11);
export const HOME_BORDER = '#E3E8EE';
export const HOME_GAP = heightPercentage(1.2);

export const rowDir = (isRTL: boolean) =>
  ({ flexDirection: isRTL ? 'row-reverse' : 'row' } as const);

export const textAlign = (isRTL: boolean) =>
  ({ textAlign: isRTL ? 'right' : 'left' } as const);
