import { StyleSheet } from 'react-native';
import {
  heightPercentage as hp,
  widthPercentage,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';
import GlobalStyles, {
  outsideMargin,
  mainpadding,
  insideMargin,
  textSize,
} from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    itmeContainer: {
      width: '100%',
      alignItems: 'center',
    },
    textStart: {
      fontSize: hp(1.1) + wp(1.1),
      flex: 0.5,
      marginBottom: insideMargin,
      fontWeight: 'bold',
      color: theme.black,
    },
    textEnd: {
      flex: 0.5,
      fontSize: hp(1.1) + wp(1.1),
      marginBottom: insideMargin,
      color: theme.black,
    },
    textEndView: {
      width: '50%',
      paddingHorizontal: insideMargin,
    },
    textStartView: {
      width: '50%',
      paddingHorizontal: insideMargin,
    },

    nameContainer: {
      flex: 0.6,
    },

    card: {
      flex: 1,
      height: '100%',
      padding: mainpadding,
      justifyContent: 'center',
    },

    row: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottomWidth: hp(0.1),
      borderColor: theme.lightTernary,
      marginVertical: outsideMargin - hp(1),
    },
    column: {},

    button: {
      marginTop: outsideMargin,
      width: '30%',
      backgroundColor: theme.primary,
      height: '100%',
    },

    mainContainer: {
      ...GlobalStyles.globalCard,
      width: widthPercentage(80),
      minHeight: '60%',
      marginVertical: outsideMargin * 2,
      paddingVertical: insideMargin,
    },

    buttonContainer: {
      width: '100%',
      justifyContent: 'space-evenly',
      alignItems: 'center',
      marginVertical: outsideMargin,
      height: '15%',
      maxHeight: hp(4),
    },
    paginationContainer: { marginTop: outsideMargin, alignItems: 'center' },
    paginationText: { fontSize: textSize, fontWeight: 'bold' },
    noDataContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: outsideMargin,
    },
  });
