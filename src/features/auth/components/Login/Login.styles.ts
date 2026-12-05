import { StyleSheet } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { insideMargin, outsideMargin, textSize } from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    mainContainer: {
      flex: 1,
      width: '100%',
      height: '100%',
      backgroundColor: theme.primary,
    },
    iconContainer: {
      alignSelf: 'center',
      flex: 0.2,
      justifyContent: 'center',
      height: '100%',
      width: '100%',
      alignItems: 'center',
    },
    commonButtonStyle: {
      backgroundColor: theme.white,
      width: widthPercentage(80),
      height: heightPercentage(6),
      borderRadius: widthPercentage(1) + widthPercentage(1),
      alignItems: 'center',
      marginTop: outsideMargin,
      alignSelf: 'center',
      borderWidth: widthPercentage(0.4),
      borderColor: theme.lightTernary,
      flexDirection: 'row',
      // Shadow for iOS
      shadowColor: theme.black,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      // Shadow for Android
      elevation: 3,
      marginVertical: insideMargin,
    },
    buttonsContainer: {
      alignItems: 'center',
      marginBottom: outsideMargin * 2,
    },
    iconButtonContainer: {
      flex: 0.2,
      alignItems: 'center',
    },
    textButtonContainer: {
      flex: 0.65,
      alignItems: 'center',
    },
    chevronRightContainer: {
      flex: 0.15,
      alignItems: 'center',
    },
    iconInsidContainer: {
      width: widthPercentage(100),
      height: heightPercentage(30),
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerText: {
      fontSize: textSize * 2.5,
      color: theme.primary,
      fontWeight: 'bold',
    },

    formContainer: {
      backgroundColor: theme.white,
      flex: 0.8,
      borderRadius: heightPercentage(2) + widthPercentage(2),
      borderBottomRightRadius: 0,
      borderBottomLeftRadius: 0,
    },
  });
