import { StyleSheet } from 'react-native';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export const styles = StyleSheet.create({
  // Room at the bottom for the floating tab bar.
  listContainer: {
    paddingHorizontal: mainpadding,
    paddingTop: heightPercentage(2),
    paddingBottom: heightPercentage(14),
    flexGrow: 1,
  },
  separator: { height: heightPercentage(1.2) },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: widthPercentage(8),
  },
  emptyIcon: {
    width: widthPercentage(20),
    height: widthPercentage(20),
    borderRadius: widthPercentage(10),
    backgroundColor: brandColors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: heightPercentage(2),
  },
  emptyTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(4.4), fontWeight: '700' },
  emptyText: {
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3.3),
    textAlign: 'center',
    marginTop: heightPercentage(0.8),
  },
});
