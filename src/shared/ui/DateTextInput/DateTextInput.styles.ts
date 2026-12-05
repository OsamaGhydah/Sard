import { StyleSheet } from 'react-native';
import GlobalStyles, { insideMargin, mainpadding, textSize } from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    inputIcon: {
      marginRight: insideMargin,
    },
    alertText: {
      fontSize: textSize,
      marginBottom: insideMargin,
      color: 'red',
    },
    disabledInput: {
      ...GlobalStyles.globalInput,
      backgroundColor: theme.lightTernary,
    },
    textDate: {
      fontSize: textSize,
      color: theme.primary,
      // paddingLeft: insideMargin,
      // paddingRight: insideMargin,
    },
    buttnContainer: {
      ...GlobalStyles.globalInput,
      paddingHorizontal: mainpadding,
      // paddingRight: mainpadding,
    },
    dateContainer: {
      width: '94%',
    },
    IconContanier: {
      // ...GlobalStyles.globalInputIcon,
      width: '100%',
    },
    IconXContanier: {
      ...GlobalStyles.globalInputIcon,
      width: '100%',
    },
    disabledIconContanier: {
      ...GlobalStyles.globalInputIcon,
      width: '100%',
    },
  });
