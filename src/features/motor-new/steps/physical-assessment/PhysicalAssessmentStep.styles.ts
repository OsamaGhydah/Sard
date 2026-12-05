import { StyleSheet } from 'react-native';

import {
  borderRadius,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';

import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

const BRAND = '#1CB3F7';

export const createStyles = (_theme?: any, isRTL = false) =>
  StyleSheet.create({
    rootColumn: {
      width: '100%',
      minHeight: heightPercentage(50),
    },

    /* ---------- TOP CARD ---------- */

    inspectionCard: {
      backgroundColor: BRAND,
      borderRadius: borderRadius,
      paddingVertical: heightPercentage(2.2),
      paddingHorizontal: mainpadding,
      marginTop: outsideMargin,
      alignItems: 'center',
      width: '100%',
    },

    inspectionTitle: {
      fontSize: textSize * 1.15,
      color: _theme.white,
      fontWeight: '700',
      marginBottom: heightPercentage(0.8),
      textAlign: 'center',
    },

    inspectionDescription: {
      fontSize: textSize * 0.95,
      color: _theme.white,
      textAlign: 'center',
    },

    /* ---------- WHAT HAPPENS CARD ---------- */

    stepsCard: {
      backgroundColor: _theme.white,
      borderRadius: borderRadius,
      borderWidth: widthPercentage(0.35),
      borderColor: _theme.darkTernary,
      marginTop: outsideMargin,
      paddingVertical: heightPercentage(2),
      paddingHorizontal: mainpadding,
      width: '100%',
    },

    stepsTitle: {
      fontSize: textSize * 1.1,
      fontWeight: '700',
      color: _theme.black,
      marginBottom: heightPercentage(2),
      textAlign: isRTL ? 'right' : 'left',
    },

    /* ---------- STEP ROW ---------- */

    stepRow: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'flex-start',
      marginBottom: heightPercentage(2),
    },

    stepNumberCircle: {
      width: widthPercentage(8),
      height: widthPercentage(8),
      borderRadius: widthPercentage(10),
      backgroundColor: _theme.lightTernary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: isRTL ? 0 : widthPercentage(3),
      marginLeft: isRTL ? widthPercentage(3) : 0,
    },

    stepNumber: {
      fontSize: textSize,
      fontWeight: '700',
      color: BRAND,
    },

    stepContent: {
      flex: 1,
    },

    stepTitle: {
      fontSize: textSize,
      fontWeight: '700',
      color: _theme.black,
      marginBottom: heightPercentage(0.3),
      textAlign: isRTL ? 'right' : 'left',
    },

    stepText: {
      fontSize: textSize * 0.9,
      color: _theme.secondary,
      lineHeight: textSize * 1.4,
      textAlign: isRTL ? 'right' : 'left',
    },

    /* ---------- FOOTER ---------- */

    footer: {
      marginTop: outsideMargin * 1.2,
      marginBottom: outsideMargin * 2,
      width: '100%',
    },

    continueButton: {
      width: '100%',
      paddingInline: mainpadding,
      backgroundColor: BRAND,
      elevation: 0,
      shadowOpacity: 0,
      boxShadow: '0px 3px 10px 1px rgba(30, 159, 218, 0.58)',
    },

    backButton: {
      backgroundColor: 'white',
      width: '100%',
      paddingInline: mainpadding,
      borderWidth: widthPercentage(0.5),
      borderColor: _theme.darkTernary,
      elevation: 0,
      shadowOpacity: 0,
      marginTop: outsideMargin,
    },

    iconBox: {
      width: widthPercentage(11),
      height: widthPercentage(11),
      borderRadius: widthPercentage(2.2),
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
