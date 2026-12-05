import { StyleSheet } from 'react-native';
import { mainpadding } from '@/shared/theme/globalStyles';

export const createStyles = () =>
  StyleSheet.create({
    scrollView: {
      paddingHorizontal: mainpadding,
    },
    loaderOverlay: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
