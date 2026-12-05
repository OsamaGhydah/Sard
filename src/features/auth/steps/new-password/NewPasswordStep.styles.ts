import { StyleSheet } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { insideMargin, smallTextSize } from '@/shared/theme/globalStyles';

export const createStyles = (theme: any) =>
  StyleSheet.create({
    hints: {
      marginBottom: insideMargin * 2,
    },
    strengthBar: {
      gap: widthPercentage(1.5),
    },
    strengthSegment: {
      flex: 1,
      height: heightPercentage(0.5),
      borderRadius: 100,
      backgroundColor: '#E3E8EE',
    },
    strengthText: {
      marginTop: insideMargin * 0.6,
      fontSize: smallTextSize * 0.9,
      color: theme.textMuted,
    },
    rules: {
      marginTop: insideMargin * 1.5,
      padding: widthPercentage(3.5),
      gap: insideMargin,
      borderRadius: widthPercentage(3),
      backgroundColor: theme.surfaceTint,
    },
    rule: {
      alignItems: 'center',
      gap: widthPercentage(2),
    },
    ruleText: {
      flex: 1,
      fontSize: smallTextSize * 0.95,
      color: theme.primary,
    },
    textRTL: { textAlign: 'right' },
    textLTR: { textAlign: 'left' },
  });
