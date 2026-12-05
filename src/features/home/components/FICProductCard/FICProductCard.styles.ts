import { StyleSheet } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { smallTextSize } from '@/shared/theme/globalStyles';
import { HOME_BORDER, HOME_RADIUS } from '@/features/home/components/homeStyles';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    // Three per row, compact (the parent wraps with a gap).
    card: {
      width: '31%',
      alignItems: 'center',
      gap: heightPercentage(0.7),
      paddingVertical: heightPercentage(1.3),
      paddingHorizontal: widthPercentage(1),
      borderRadius: HOME_RADIUS,
      borderWidth: 1,
      borderColor: HOME_BORDER,
      backgroundColor: theme.white,
    },
    iconTile: {
      width: widthPercentage(9.5),
      height: widthPercentage(9.5),
      borderRadius: HOME_RADIUS * 0.6,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceTint,
    },
    title: {
      textAlign: 'center',
      fontSize: smallTextSize * 0.85,
      color: theme.primary,
    },
  });
