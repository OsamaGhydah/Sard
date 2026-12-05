import { StyleSheet } from 'react-native';
import {
  heightPercentage,
  widthPercentage,
} from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import GlobalStyles, { outsideMargin } from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    mainContainer: {
      ...GlobalStyles.flexColumnCenter,
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    formContainer: {
      width: widthPercentage(100),
      alignItems: 'center',
      height: '80%',
      justifyContent: 'center',
    },
    actionsContainer: {
      height: heightPercentage(10),
      flexDirection: 'row',
      justifyContent: 'space-evenly',
      alignItems: 'center',
      width: widthPercentage(100),
    },
    iconContainer: {
      marginBottom: heightPercentage(2),
      marginTop: heightPercentage(4),
    },
    text: {
      fontSize: heightPercentage(1.7) + widthPercentage(1.7),
      textAlign: 'center',
      color: Colors.black,
      fontWeight:'bold'
    },
    textContainer: {
      marginVertical: heightPercentage(2),
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonContainer: {
      height: '20%',
    },

    button: {
      ...GlobalStyles.globalButton2,
      marginVertical: outsideMargin * 4,
    },
  });
