import { StyleSheet } from 'react-native';
import { widthPercentage } from '@/shared/utils/dimensions';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    container: {
      position: 'absolute',
      flexDirection: 'row',
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
    },
    dot: {
      width: widthPercentage(2),
      height: widthPercentage(2),
      borderRadius: widthPercentage(180),
      marginHorizontal: 3,
      borderWidth: 1,
      borderColor: theme.orange,
      backgroundColor: theme.orange,
      opacity: 0.5,
    },
    dotActive: {
      backgroundColor: theme.orange,
      opacity: 1,
    },
  });
