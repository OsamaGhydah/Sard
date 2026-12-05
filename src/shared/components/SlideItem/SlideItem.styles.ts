import { StyleSheet, Dimensions } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { headerSize } from '@/shared/theme/globalStyles';

const { width, height } = Dimensions.get('screen');

export const createStyles = (theme?: any, width?: any, height?: any) =>
  StyleSheet.create({
    container: {
      width: width ? width : widthPercentage(100),
      height: height ? height : heightPercentage(16),
    },
    imageStyle: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    content: {
      alignItems: 'center',
      marginTop: heightPercentage(20),
    },
    title: {
      fontSize: headerSize * 2,
      fontWeight: 'bold',
      color: theme.white,
    },
    description: {
      fontSize: headerSize * 1.2,
      marginVertical: 12,
      color: theme.white,
    },
  });
