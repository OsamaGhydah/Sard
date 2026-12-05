import { StyleSheet } from 'react-native';

import {
  borderRadius,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

const BRAND = '#1CB3F7';
const CARD_RADIUS = widthPercentage(3.5);

export const createStyles = (_theme?: any, isRTL = false) =>
  StyleSheet.create({
    rootColumn: {
      width: '100%',
      minHeight: heightPercentage(50),
    },

    resultsCard: {
      width: '100%',
      borderRadius: CARD_RADIUS,
      borderWidth: widthPercentage(0.35),
      borderColor: '#E5E7EB',
      backgroundColor: _theme.white,
      marginTop: outsideMargin * 0.5,
      paddingHorizontal: mainpadding,
      paddingTop: mainpadding * 1.2,
      paddingBottom: mainpadding * 1.3,
    },

    premiumBlock: {
      width: '100%',
      alignItems: 'center',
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

    policyNumber: {
      fontSize: textSize * 1.15,
      fontWeight: '700',
      color: '#111827',
      marginTop: heightPercentage(1.4),
      textAlign: 'center',
    },

    pricingText: {
      fontSize: textSize * 2.15,
      fontWeight: '700',
      color: '#111827',
      marginTop: heightPercentage(0.8),
      textAlign: 'center',
    },

    typeText: {
      fontSize: textSize * 1.05,
      color: _theme.darkTernaryKh,
      marginTop: heightPercentage(0.35),
      textAlign: 'center',
    },

    discountSection: {
      width: '100%',
      marginTop: heightPercentage(2.4),
    },

    saveTitle: {
      fontSize: textSize * 1.15,
      fontWeight: '700',
      color: '#111827',
      marginBottom: heightPercentage(0.8),
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    discountLabel: {
      fontSize: textSize * 0.98,
      color: '#6B7280',
      marginBottom: heightPercentage(0.8),
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    promoInput: {
      width: '100%',
      borderWidth: widthPercentage(0.35),
      borderColor: '#E5E7EB',
      borderRadius: borderRadius,
      paddingHorizontal: mainpadding * 0.9,
      paddingVertical: heightPercentage(1.35),
      fontSize: textSize,
      color: _theme.black,
      backgroundColor: _theme.white,
    },

    offersBox: {
      width: '100%',
      marginTop: heightPercentage(1.4),
      backgroundColor: '#EAF7FE',
      borderRadius: CARD_RADIUS,
      paddingHorizontal: mainpadding * 0.7,
      paddingVertical: heightPercentage(1.4),
    },

    offersRow: {
      width: '100%',
      alignItems: 'flex-start',
    },

    offersTextWrap: {
      flex: 1,
      marginHorizontal: widthPercentage(2.5),
    },

    offersTitle: {
      fontSize: textSize * 1.02,
      fontWeight: '700',
      color: '#111827',
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    offersSubtitle: {
      fontSize: textSize * 0.88,
      color: '#6B7280',
      marginTop: heightPercentage(0.25),
      lineHeight: textSize * 1.35,
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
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
