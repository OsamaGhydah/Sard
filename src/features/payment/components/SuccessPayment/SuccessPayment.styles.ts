import { StyleSheet } from 'react-native';
import { insideMargin, mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
export const createStyles = (theme?: any, isRTL?: any) =>
  StyleSheet.create({
    mainContainer: { paddingInline: mainpadding },
    container: {
      alignItems: 'center',
      minHeight: heightPercentage(100),
      paddingBottom: outsideMargin * 2.5,
    },
    timeoutContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: heightPercentage(4),
    },
    timeoutText: {
      textAlign: 'center',
      marginBottom: 24,
    },
    bannerPending: {
      backgroundColor: '#1e9fda4f',
      paddingVertical: mainpadding,
      paddingHorizontal: mainpadding * 1.2,
      borderRadius: widthPercentage(2),
      marginBottom: mainpadding,
      borderLeftWidth: isRTL ? 0 : 4,
      borderLeftColor: isRTL ? theme.transparent : theme.primary,
      borderRightWidth: isRTL ? 4 : 0,
      borderRightColor: isRTL ? theme.primary : theme.transparent,
    },
    pendingColor: {
      backgroundColor: '#1e9fda4f',
      borderLeftWidth: isRTL ? 0 : 4,
      borderLeftColor: isRTL ? theme.transparent : theme.primary,
      borderRightWidth: isRTL ? 4 : 0,
      borderRightColor: isRTL ? theme.primary : theme.transparent,
    },
    timeOutColor: {
      backgroundColor: '#DC2626',
      borderLeftWidth: isRTL ? 0 : 4,
      borderLeftColor: isRTL ? theme.transparent : '#b62020',
      borderRightWidth: isRTL ? 4 : 0,
      borderRightColor: isRTL ? '#b62020' : theme.transparent,
    },

    bannerPendingContent: {
      alignItems: 'center',
      maxWidth: widthPercentage(80),
    },
    bannerSpinner: {
      marginRight: isRTL ? 0 : insideMargin,
      marginLeft: isRTL ? insideMargin : 0,
    },

    bannerTextPending: {
      fontSize: textSize * 1.05,
      color: theme.black,
      lineHeight: 20,
      width: '95%',
    },
    bannerTextSuccess: {
      fontSize: textSize * 1.05,
      color: theme.green,
      fontWeight: '600',
    },
    backToHomeContainer: {
      marginHorizontal: outsideMargin,
      marginTop: mainpadding,
      marginBottom: mainpadding * 2,
    },

    policyHeaderText: {
      fontSize: textSize * 1.2,
    },
    orderText: {
      fontWeight: 'bold',
      fontSize: textSize * 1.2,
      marginVertical: outsideMargin,
    },

    headerContainer: {
      alignContent: 'center',
      justifyContent: 'center',
      marginBottom: outsideMargin,
    },

    desc1Text: {
      fontSize: textSize * 1.2,
      marginBottom: heightPercentage(0.7),
    },
    desc2Text: {
      fontSize: textSize * 1.2,
      marginBottom: outsideMargin,
    },
    footerContainer: {
      marginTop: outsideMargin * 0.8,
      justifyContent: 'center',
      gap: heightPercentage(1.5),
      width: '100%',
      paddingBottom:heightPercentage(10)
    },

    downloadButton: {
      backgroundColor: '#1CB3F7',
      width: '100%',
      paddingInline: mainpadding,
      elevation: 0,
      shadowOpacity: 0,
      boxShadow: '0px 3px 10px 1px rgba(30, 159, 218, 0.58)',
    },
    downloadButtonText: { fontSize: textSize },
    newQuoteButton: {
      backgroundColor: 'white',
      width: '100%',
      paddingInline: mainpadding,
      paddingVertical: 0,
      borderWidth: widthPercentage(0.5),
      borderColor: 'transparent',
      elevation: 0,
    },

    newQuoteText: {
      textDecorationLine: 'underline',
      color: theme.primary,
      fontSize: textSize,
    },
  });
