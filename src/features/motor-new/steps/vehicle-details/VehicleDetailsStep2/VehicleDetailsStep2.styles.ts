import { StyleSheet } from 'react-native';

import { outsideMargin, textSize } from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    coverageTitleContainer: {
      marginBottom: outsideMargin,
    },
    coverageTitle: {
      fontSize: textSize * 1.2,
    },
    durationText: {
      fontSize: textSize,
      marginBottom: outsideMargin / 2,
    },
    container: {
      position: 'relative',
    },
    tooltip: {
      width: '100%',
    },
    tooltipText: {
      fontSize: textSize,
    },
  });
