import { StyleSheet } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import {
  headerSize,
  insideMargin,
  outsideMargin,
  smallTextSize,
  textSize,
} from '@/shared/theme/globalStyles';

const radius = widthPercentage(3);
const controlHeight = heightPercentage(6);
const badgeSize = widthPercentage(14);

export const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      width: '100%',
      paddingTop: outsideMargin,
    },

    badge: {
      width: badgeSize,
      height: badgeSize,
      borderRadius: radius * 1.3,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceTint,
      marginBottom: outsideMargin * 1.5,
    },
    title: {
      fontSize: headerSize * 1.4,
      fontWeight: 'bold',
      color: theme.primary,
    },
    subtitle: {
      marginTop: insideMargin,
      fontSize: smallTextSize,
      color: theme.textMuted,
      lineHeight: smallTextSize * 1.6,
    },
    textRTL: { textAlign: 'right' },
    alignEnd: { alignSelf: 'flex-end' },
    alignStart: { alignSelf: 'flex-start' },

    // Method cards
    methods: {
      marginTop: outsideMargin * 2,
      gap: insideMargin * 1.5,
    },
    methodCard: {
      alignItems: 'center',
      gap: insideMargin * 1.5,
      paddingHorizontal: widthPercentage(4),
      height: controlHeight * 1.35,
      borderRadius: radius,
      borderWidth: 1,
      borderColor: '#D5DCE3',
      backgroundColor: theme.white,
    },
    methodCardSelected: {
      borderColor: theme.secondary,
      backgroundColor: theme.surfaceTint,
    },
    methodIcon: {
      width: widthPercentage(10),
      height: widthPercentage(10),
      borderRadius: widthPercentage(5),
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceTint,
    },
    methodText: { flex: 1 },
    methodLabel: {
      fontSize: textSize,
      color: theme.primary,
      fontWeight: '600',
    },
    methodValue: {
      marginTop: 2,
      fontSize: smallTextSize,
      color: theme.textMuted,
    },

    // Code boxes
    codeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: outsideMargin * 2,
    },
    codeBox: {
      width: widthPercentage(12.5),
      height: widthPercentage(14),
      borderRadius: radius,
      borderWidth: 1,
      borderColor: '#D5DCE3',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.white,
    },
    codeBoxFilled: {
      backgroundColor: theme.background,
    },
    codeBoxActive: {
      borderColor: theme.secondary,
      borderWidth: 1.5,
    },
    codeDigit: {
      fontSize: headerSize * 1.2,
      fontWeight: '600',
      color: theme.primary,
    },
    // The real input sits invisibly over the boxes.
    hiddenInput: {
      ...StyleSheet.absoluteFill,
      opacity: 0,
    },

    resendRow: {
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: outsideMargin * 1.5,
    },
    mutedText: {
      fontSize: smallTextSize,
      color: theme.textMuted,
    },
    linkText: {
      fontSize: smallTextSize,
      color: theme.secondary,
      fontWeight: '600',
    },

    button: {
      width: '100%',
      height: controlHeight,
      borderRadius: radius,
      backgroundColor: theme.primary,
      marginTop: outsideMargin * 2,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 0,
      shadowOpacity: 0,
    },
  });
