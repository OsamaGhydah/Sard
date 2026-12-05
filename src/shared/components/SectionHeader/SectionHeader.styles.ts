import { textSize } from '@/shared/theme/globalStyles';
import { StyleSheet } from 'react-native';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    text: {
      fontSize: textSize * 1.1,
      color: theme.black,
      fontWeight: 'bold',
    },
  });
