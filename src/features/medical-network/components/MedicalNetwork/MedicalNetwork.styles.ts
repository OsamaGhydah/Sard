import { StyleSheet } from 'react-native';
import {
  heightPercentage,
  heightPercentage as hp,
  widthPercentage,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';
import {
  headerSize,
  insideMargin,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    mainContainer: {
      marginTop: heightPercentage(2),
    },
    cardViwe: {
      padding: mainpadding,
      marginVertical: outsideMargin,
    },
    container: {
      flex: 1,
      minHeight: heightPercentage(100),
    },
    imageRecentlyStyle: {
      width: wp(45),
      height: wp(40),
      borderRadius: wp(0.4),
      marginHorizontal: insideMargin,
      borderWidth: hp(0.4),
      borderColor: theme.white,
      backgroundColor: theme.white,
    },
    recentlyText: {
      fontSize: textSize * 0.8,
      fontWeight: '500',
      color: theme.black,
    },
    textContainer: {
      borderRadius: widthPercentage(10),
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: outsideMargin,
      padding: mainpadding,
    },
    headerText: {
      textAlign: 'center',
      color: theme.black,
      fontSize: headerSize,
      marginVertical: insideMargin,
    },
    logoContainer: {
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'center',
      borderWidth: hp(0.4),
    },
    sectionContainer: {
      marginTop: outsideMargin,
      padding: mainpadding,
    },
    labelStyle: {
      color: 'red',
      fontSize: 20,
    },
    btn: {},
  });
