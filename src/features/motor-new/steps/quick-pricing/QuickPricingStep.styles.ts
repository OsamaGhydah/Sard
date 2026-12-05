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

    coverageAmountCard: {
      // parent CustomColumnView aligns children to flex-start, so the card would
      // otherwise shrink to the width of whatever text is in the input
      width: '100%',
      borderRadius: borderRadius,
      borderWidth: widthPercentage(0.35),
      borderColor: _theme.darkTernary,
      backgroundColor: _theme.white,
      marginTop: outsideMargin * 0.5,
      paddingHorizontal: mainpadding,
      paddingTop: mainpadding * 1.1,
      paddingBottom: mainpadding * 1.4,
    },

    coverageAmountLabel: {
      fontSize: textSize * 1.05,
      color: _theme.secondary,
      marginBottom: heightPercentage(0.6),
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    sumInsuredHeading: {
      fontSize: textSize * 1.1,
      fontWeight: '700',
      color: _theme.black,
      marginBottom: heightPercentage(1),
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    sumInsuredInput: {
      borderWidth: widthPercentage(0.35),
      borderColor: _theme.darkTernary,
      borderRadius: borderRadius,
      paddingHorizontal: mainpadding * 0.9,
      paddingVertical: heightPercentage(1.35),
      fontSize: textSize,
      color: _theme.black,
      backgroundColor: _theme.white,
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    premiumBlock: {
      width: '100%',
      alignItems: 'center',
      marginTop: heightPercentage(2),
    },

    shieldContainer: {
      alignItems: 'center',
      backgroundColor: _theme.lightTernary,
      paddingHorizontal: mainpadding * 0.85,
      paddingVertical: heightPercentage(0.9),
      borderRadius: widthPercentage(10),
      gap: widthPercentage(2),
    },

    coverageTitle: {
      fontSize: textSize * 0.98,
      fontWeight: '600',
      color: _theme.black,
      flexShrink: 1,
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    pricingText: {
      fontSize: textSize * 2.15,
      fontWeight: '700',
      color: _theme.black,
      marginTop: heightPercentage(1),
      textAlign: 'center',
    },

    typeText: {
      fontSize: textSize * 1.05,
      color: _theme.darkTernaryKh,
      marginTop: heightPercentage(0.4),
      textAlign: 'center',
    },

    footer: {
      marginTop: outsideMargin * 1.2,
      marginBottom: outsideMargin * 2,
      justifyContent: 'center',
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
      marginVertical: outsideMargin,
    },
  });
