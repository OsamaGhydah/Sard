import { StyleSheet } from 'react-native';
import {
  heightPercentage,
  widthPercentage,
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
      marginVertical: outsideMargin,
      width:'100%',
      paddingHorizontal:insideMargin*.5
    },
    headerContainer: { marginVertical: insideMargin },
    headerText: { fontSize: headerSize * 1.2 },

    selectCard: {
      backgroundColor: theme.lightTernary,
      borderColor: theme.primary,
      borderWidth: widthPercentage(0.1) + heightPercentage(0.1),
    },
    card: {
      backgroundColor: theme.white,
      height: heightPercentage(7),
      justifyContent: 'center',
      paddingHorizontal: mainpadding,
      borderColor: theme.white,
      borderWidth: widthPercentage(0.1) + heightPercentage(0.1),
    },

    iconContainer: {
      marginHorizontal: insideMargin,
      width: widthPercentage(3) + heightPercentage(3),
      height: widthPercentage(3) + heightPercentage(3),
      backgroundColor: theme.softTernary,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: heightPercentage(180),
    },

    linearGradientContainer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      height: heightPercentage(9),
      backgroundColor: theme.primary,
      borderRadius: widthPercentage(1) + heightPercentage(1),
      width: widthPercentage(90),
      alignSelf: 'center',
    },
    leftSection: {
      width: '25%',
      overflow: 'hidden',
      alignItems: 'center',
    },
    rightSection: {
      width: '80%',
      overflow: 'hidden',
      justifyContent: 'center',
    },

    mainText: {
      color: theme.white,
      fontWeight: 'bold',
      fontSize: headerSize,
    },

    text: {
      color: theme.white,
      fontSize: textSize * 0.8,
    },

    rightTextSection: {
      width: '75%',
      overflow: 'hidden',
      justifyContent: 'center',
    },
    rightIconSection: {
      width: '25%',
      overflow: 'hidden',
      justifyContent: 'flex-end',
      alignItems: 'center',
      paddingBottom: heightPercentage(1),
    },

    btnForForm: {
      width: widthPercentage(40),
      height: heightPercentage(4.5),
      borderRadius: heightPercentage(0.3) + widthPercentage(0.3),
      borderColor: theme.secondary,
    },
  });
