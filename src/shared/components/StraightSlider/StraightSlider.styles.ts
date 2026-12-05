import { StyleSheet } from 'react-native';
import {
  heightPercentage,
  widthPercentage,
} from '@/shared/utils/dimensions';
import { borderRadius } from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any, height?: number) =>
  StyleSheet.create({
    slider: {
      height: height ? height : heightPercentage(30),
      width: widthPercentage(90),
      alignItems:'center',
      justifyContent:'center'
    },
    SliderContainer: {
      alignSelf: 'center',
      width: '100%',
      overflow: 'hidden',
      height: heightPercentage(16),
      borderRadius: borderRadius,
      alignItems: 'center',
      margin:0

    },
  });
