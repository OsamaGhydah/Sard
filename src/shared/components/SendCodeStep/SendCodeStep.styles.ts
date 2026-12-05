import { StyleSheet } from 'react-native';
import {
  heightPercentage,
  widthPercentage,
} from '@/shared/utils/dimensions';
import GlobalStyles, {
  headerSize,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    button: {
      ...GlobalStyles.globalButton2,
      marginVertical: outsideMargin * 4,
    },
    inputContainer: {
      width: widthPercentage(90),
    },
    lable: {
      color: theme.black,
      fontSize: textSize,
    },
    mainContainer: {
      padding: mainpadding,
      minHeight: heightPercentage(80),
      width: '100%',
    },
    headerContainer: {
      height: '20%',
      paddingVertical: mainpadding,
      width: '100%',
    },
    mainHeaderText: {
      fontSize: headerSize * 1.5,
      fontWeight: 'bold',
      width: '100%',
    },
    headerText: { fontSize: headerSize },
    formContainer: {
      height: '70%',
      marginVertical: outsideMargin,
      width: '100%',
    },
    buttonContainer: {
      height: '10%',
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
