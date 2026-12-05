import { StyleSheet } from 'react-native';
import { widthPercentage } from '@/shared/utils/dimensions';
import {
  insideMargin,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';

export const createStyles = (theme: any, isRTL?: boolean) =>
  StyleSheet.create({
    root: { flex: 1 },
    scroll: { paddingInline: mainpadding },
    header: {
      alignItems: 'center',
      paddingTop: outsideMargin,
    },
    checkIcon: {
      marginBottom: outsideMargin,
    },
    title: {
      fontSize: textSize * 1.25,
      color: '#1F2937',
      textAlign: 'center',
    },
    policyCode: {
      fontSize: textSize * 1.3,
      fontWeight: '700',
      color: '#111827',
      marginVertical: outsideMargin,
      textAlign: 'center',
    },
    orderRow: {
      marginBottom: insideMargin,
    },
    orderText: {
      fontSize: textSize * 1.15,
      fontWeight: '600',
      color: '#111827',
    },
    banner: {
      paddingVertical: mainpadding,
      paddingHorizontal: mainpadding * 1.2,
      borderRadius: widthPercentage(2),
      marginBottom: mainpadding,
      borderLeftWidth: isRTL ? 0 : 4,
      borderRightWidth: isRTL ? 4 : 0,
      alignSelf: 'stretch',
    },
    bannerPending: {
      backgroundColor: '#1e9fda4f',
      borderColor: theme.primary,
    },
    bannerError: {
      backgroundColor: '#DC2626',
      borderColor: '#b62020',
    },
    bannerContent: {
      alignItems: 'center',
    },
    bannerIcon: {
      marginRight: isRTL ? 0 : insideMargin,
      marginLeft: isRTL ? insideMargin : 0,
    },
    bannerText: {
      flex: 1,
      fontSize: textSize * 1.05,
      color: theme.black,
      lineHeight: 20,
    },
    bannerTextError: {
      color: theme.white,
    },
    thanksText: {
      fontSize: textSize * 1.15,
      color: '#1F2937',
      textAlign: 'center',
      lineHeight: 26,
    },
    driveSafeRow: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    emoji: {
      fontSize: textSize * 1.15,
      // Same line box as the text next to it.
      lineHeight: 26,
      includeFontPadding: false,
      textAlignVertical: 'center',
      // Android's emoji glyph is drawn low in its line box; lift it to the
      // text's visual centre.
      transform: [{ translateY: -textSize * 0.2 }],
    },
    card: {
      marginTop: outsideMargin * 1.5,
      marginBottom: outsideMargin * 2,
      padding: mainpadding,
      borderRadius: widthPercentage(4),
      backgroundColor: theme.white,
      borderWidth: 1,
      borderColor: '#E5E7EB',
      justifyContent: 'space-between',
      shadowColor: '#000',
      shadowOpacity: 0.08,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 },
      elevation: 3,
    },
    // Direction comes from CustomRowView.
    grid: {
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    gridItem: {
      width: '48%',
      alignItems: 'flex-start',
      marginBottom: outsideMargin * 1.2,
    },
    iconBox: {
      width: widthPercentage(8),
      height: widthPercentage(8),
      borderRadius: widthPercentage(2),
      backgroundColor: '#E3F5FD',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: isRTL ? 0 : insideMargin,
      marginLeft: isRTL ? insideMargin : 0,
    },
    iconText: {
      color: theme.primary,
      fontSize: textSize * 1.2,
      fontWeight: '700',
    },
    gridTextWrap: { flex: 1 },
    gridLabel: {
      fontSize: textSize * 0.85,
      color: '#1F2937',
    },
    gridValue: {
      fontSize: textSize * 0.75,
      color: '#6B7280',
      marginTop: 2,
    },
    cardFooter: {
      alignItems: 'center',
      marginTop: outsideMargin,
    },
    // Same as the shared SuccessPayment's Download Policy button.
    downloadButton: {
      backgroundColor: '#1CB3F7',
      width: '100%',
      paddingInline: mainpadding,
      elevation: 0,
      shadowOpacity: 0,
      boxShadow: '0px 3px 10px 1px rgba(30, 159, 218, 0.58)',
    },
    downloadText: { fontSize: textSize },
  });
