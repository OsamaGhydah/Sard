import { StyleSheet } from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import GlobalStyles, {
  insideMargin,
  outsideMargin,
} from '@/shared/theme/globalStyles';

export const modalOptionsFontSize = wp(1.9) + hp(1);
export const createStyles = (theme?: any) =>
  StyleSheet.create({
    buttonContainer: {
      width: '50%',
    },
    button: {
      ...GlobalStyles.globalButton1,
      width: '80%',
      height: hp(4),
    },

    documentContainer: {
      flex: 7,
      marginVertical: hp(2),
      width: '100%',
    },
    buttonsContainer: {
      flex: 3,
      flexDirection: 'row',
      justifyContent: 'space-evenly',
      width: '100%',
    },

    container: {},
    textStyle: {
      color: theme.white,
      fontSize: wp(1.5) + hp(1.5),
    },
    disabledButton: {
      opacity: 0.5,
    },
    input: {
      width: '70%',
    },
    container2: {
      alignSelf: 'center',
    },
    mainButtonContainer: {
      width: '30%',
      height: hp(6),
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
    },

    fileContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: hp(0.5) + wp(0.5),
      flex: 2,
    },
    iconContainer: {
      flexDirection: 'row',
      alignSelf: 'flex-end',
      justifyContent: 'space-between',
    },
    fileText: {
      fontSize: wp(2) + wp(2),
      flexWrap: 'wrap',
      flex: 1,
    },
    icon: {
      marginHorizontal: wp(1),
    },
    centerContainer: {
      flexDirection: 'column',
      justifyContent: 'space-between',
      flex: 1,
    },
    iconAndText: {
      alignItems: 'center',
      justifyContent: 'flex-start',
      flexDirection: 'row',
      width: '100%',
    },
    btnStyle: {
      width: '100%',
      height: hp(3) + wp(3),
      alignItems: 'center',
    },
    optionsMargin: {
      marginHorizontal: hp(1) + wp(1),
      fontSize: modalOptionsFontSize,
    },
    container1: {
      backgroundColor: '#000000aa',
      flex: 1,
      justifyContent: 'center',
      minHeight: hp(30),
    },
    mainContainer: {
      minHeight: '20%',
      marginVertical: outsideMargin * 2,
      paddingVertical: insideMargin,

    },

    topView: {
      borderBottomWidth: hp(0.2),
      borderBlockColor: theme.lightTernary,
      paddingVertical: hp(1.3) + wp(1.3),
      justifyContent: 'space-between',
      flex: 2,
      width: '100%',
    },
    infoView: {
      flex: 8,
      width: '100%',
    },
    secondContainer: {
      marginVertical: hp(1.5),
    },
    title: {
      fontSize: hp(1.7) + wp(1.7),
      color: theme.primary,
      fontWeight: 'bold',
    },
    speakerImage: {
      width: wp(8) + hp(8),
      height: wp(8) + hp(8),
      borderRadius: wp(180),
      marginBottom: hp(1),
      shadowColor: 'black',
      shadowOpacity: 0.26,
      shadowOffset: { width: 0, height: hp(2) },
      shadowRadius: hp(1) + wp(1),
      elevation: 5,
      alignSelf: 'center',
    },
    imageContainer: {
      height: hp(20),
      width: '100%',
      marginVertical: outsideMargin,
    },
    imageStyle: { width: '100%', height: '100%', resizeMode: 'contain' },
    mainImageContainer: { width: '100%', flex: 1 },
  });
