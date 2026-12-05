import { StyleSheet } from 'react-native';

import { mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    container: {
      padding: mainpadding,
      backgroundColor: '#EFF6FF',
      borderRadius: widthPercentage(1) + heightPercentage(1),
      borderWidth: widthPercentage(0.4),
      borderColor: '#DBEAFE',
      gap: widthPercentage(4),
      marginBottom: outsideMargin,
      width: '100%',
    },

    icon: {
      alignContent: 'center',
    },

    desc: {
      color: '#536174',
      fontSize: textSize,
    },

    textContainer: {
      width: '85%',
    },
  });
