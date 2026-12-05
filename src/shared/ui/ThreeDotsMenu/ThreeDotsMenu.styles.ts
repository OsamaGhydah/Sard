import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { insideMargin, textSize } from '@/shared/theme/globalStyles';
import { StyleSheet } from 'react-native';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    overlay: {
      backgroundColor: theme.black,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 5,
    },
    menu: {
      position: 'absolute',
      backgroundColor: theme.white,
      borderRadius: 8,
      padding: insideMargin,
      width: widthPercentage(35),
      elevation: 5,
      top: heightPercentage(0),
      zIndex: 10,
    },
    menuItem: {
      paddingVertical: heightPercentage(1),
    },
    menuText: {
      fontSize: textSize,
    },
  });

