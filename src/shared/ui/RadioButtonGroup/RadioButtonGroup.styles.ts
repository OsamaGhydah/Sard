import { StyleSheet } from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import { insideMargin } from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    alertText: {
      fontSize: wp(1.5) + hp(1.5),
      marginBottom: hp(2),
    },
    iconContanier: {
      marginVertical: insideMargin,
    },
    activeIconContanier: {
      borderRadius: 180,
      borderWidth: wp(0.6),
      alignItems: 'center',
      justifyContent: 'center',
      padding: 3,
      marginVertical: insideMargin*.5,
      borderColor: theme.orange
    },
    background: {
      opacity: 0.8,
    },
    mainContainer: {
      width: '95%',
      alignItems: 'center',
    },
  });
