import { StyleSheet } from 'react-native';
import {
  heightPercentage,
  widthPercentage,
} from '@/shared/utils/dimensions';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    formContainer: {
      flex: 1,
      width: widthPercentage(100),
      alignItems: 'center',
    },
    actionsContainer: {
      height: heightPercentage(10),
      flexDirection: 'row',
      justifyContent: 'space-evenly',
      alignItems: 'center',
      width: widthPercentage(100),
    },
    CardContainer: {
      width: '80%',
      justifyContent: 'center',
      alignItems: 'center',
      marginVertical: heightPercentage(5),
    },
    iconContainer: {
      marginBottom: heightPercentage(2),
      marginTop: heightPercentage(4),
    },
    text: {
      fontSize: heightPercentage(1.7) + widthPercentage(1.7),
      textAlign: 'center',
      color: theme.black,
    },
    textContainer: {
      marginVertical: heightPercentage(2),
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonContainer: {
      marginVertical: heightPercentage(3),
    },
  });
