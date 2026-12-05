import { StyleSheet } from 'react-native';
import { widthPercentage } from '@/shared/utils/dimensions';
import { textSize } from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    buttonContainer: {
      width: widthPercentage(70),
      height: widthPercentage(10),
      borderRadius: widthPercentage(1) + widthPercentage(1),
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
    },
    textStyle: {
      color: theme.white,
      fontSize: textSize,
    },
    disabledButton: {},
       labelContainer: {
      alignSelf: 'stretch',
      minWidth: 0,
      width: '100%',
      paddingHorizontal: widthPercentage(1.5),
      justifyContent: 'center',
    }, 

  });
