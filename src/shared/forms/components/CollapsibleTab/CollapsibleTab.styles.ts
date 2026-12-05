import {StyleSheet} from 'react-native';
import { heightPercentage, widthPercentage, widthPercentage as wp } from '@/shared/utils/dimensions';
import {outsideMargin} from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    sectionHeader: {
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: heightPercentage(1.5),
      borderTopWidth: wp(0.5),
      borderColor: theme.lightTernary,
    },
    sectionTitle: {
      fontSize: widthPercentage(4),
      color: theme?.secondary,
      fontWeight: 'bold',
    },
    daySpeakersTitle: {
      color: theme?.primary,
      marginTop: outsideMargin,
    },
    collapsibleContent: {
      backgroundColor: theme?.white,
    },
  });
