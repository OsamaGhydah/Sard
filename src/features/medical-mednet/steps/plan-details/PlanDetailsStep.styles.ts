import { StyleSheet } from 'react-native';
import { outsideMargin, textSize } from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    coverageTitleContainer: { marginBottom: outsideMargin },
    coverageTitle: { fontSize: textSize },
  });
