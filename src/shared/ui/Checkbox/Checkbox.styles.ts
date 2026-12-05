import { StyleSheet } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      width: '100%',
    },
    title: {
      marginHorizontal: widthPercentage(1) + heightPercentage(1),
    },
    mainContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
  });
