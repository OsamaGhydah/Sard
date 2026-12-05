import { TRAVEL_TEST_DATA } from '@/testData';
import type { Traveller } from '@/features/travel/types';
import { addMonths, parseDate } from '@/features/travel/utils/travelDates';

export type PassportState = 'required' | 'complete' | 'expiring';

// The passport must stay valid `passportMarginMonths` after the return date.
export const passportState = (t: Traveller, returnDate?: string): PassportState => {
  if (!t.passportNo || !t.passportExpiry) return 'required';
  const exp = parseDate(t.passportExpiry);
  const ret = parseDate(returnDate);
  if (!exp || !ret) return 'required';
  return exp >= addMonths(ret, TRAVEL_TEST_DATA.passportMarginMonths) ? 'complete' : 'expiring';
};
