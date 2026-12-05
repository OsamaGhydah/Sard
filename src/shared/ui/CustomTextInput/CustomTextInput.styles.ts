import { StyleSheet } from 'react-native';
import GlobalStyles from '@/shared/theme/globalStyles';
export const createStyles = (theme?: any) =>
  StyleSheet.create({
    inputContainer: {
      ...GlobalStyles.globalInput,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: '#333',
    },
    rtlText: {
      textAlign: 'right',
    },
  });
