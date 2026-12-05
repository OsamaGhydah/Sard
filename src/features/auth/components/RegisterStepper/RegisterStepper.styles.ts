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

export const createStepStyles = (theme: any) =>
  StyleSheet.create({
    // Progress: 3 segments + "Step x of 3 · name"
    progress: {
      marginTop: insideMargin,
      gap: widthPercentage(1.5),
    },
    segment: {
      flex: 1,
      height: heightPercentage(0.5),
      borderRadius: 100,
      backgroundColor: '#E3E8EE',
    },
    segmentActive: {
      backgroundColor: theme.secondary,
    },
    stepLabel: {
      marginTop: insideMargin,
      fontSize: smallTextSize * 0.9,
      color: theme.textMuted,
    },

    stepBadge: {
      width: widthPercentage(14),
      height: widthPercentage(14),
      borderRadius: radius * 1.3,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceTint,
      marginTop: outsideMargin,
    },
    alignEnd: { alignSelf: 'flex-end' },
    alignStart: { alignSelf: 'flex-start' },

    titleSection: {
      marginTop: outsideMargin * 1.5,
      marginBottom: outsideMargin,
    },
    title: {
      fontSize: headerSize * 1.5,
      fontWeight: 'bold',
      color: theme.primary,
    },
    highlight: { color: theme.secondary },
    subtitle: {
      marginTop: insideMargin,
      fontSize: smallTextSize,
      lineHeight: smallTextSize * 1.6,
      color: theme.textMuted,
    },
    textRTL: { textAlign: 'right', writingDirection: 'rtl' },
    textLTR: { textAlign: 'left', writingDirection: 'ltr' },

    footerRow: {
      justifyContent: 'center',
      alignItems: 'center',
      gap: widthPercentage(1.5),
      marginTop: outsideMargin * 1.5,
    },
    mutedText: { fontSize: smallTextSize, color: theme.textMuted },
    linkText: { fontSize: smallTextSize, color: theme.secondary },

    // Result (success / fail)
    result: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: outsideMargin * 3,
    },
    resultBadge: {
      width: widthPercentage(20),
      height: widthPercentage(20),
      borderRadius: 100,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: outsideMargin * 1.5,
    },
    resultTitle: {
      textAlign: 'center',
      fontSize: headerSize * 1.4,
      fontWeight: 'bold',
      color: theme.primary,
    },
    resultText: {
      textAlign: 'center',
      marginTop: insideMargin,
      fontSize: smallTextSize,
      lineHeight: smallTextSize * 1.6,
      color: theme.textMuted,
    },

    buttons: {
      width: '100%',
      gap: insideMargin * 1.5,
      marginTop: outsideMargin * 2,
    },
    primaryButton: {
      height: controlHeight,
      borderRadius: radius,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.primary,
    },
    primaryButtonText: {
      textAlign: 'center',
      fontSize: textSize,
      color: theme.white,
    },
    outlineButton: {
      height: controlHeight,
      borderRadius: radius,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: '#D5DCE3',
      backgroundColor: theme.white,
    },
    outlineButtonText: {
      textAlign: 'center',
      fontSize: textSize,
      color: theme.primary,
    },
  });
