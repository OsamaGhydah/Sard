import { StyleSheet } from 'react-native';

import { mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export const createStyles = (theme?: any, isRTL?: any) =>
  StyleSheet.create({
    container: {
      paddingVertical: mainpadding,
    },

    topRow: {
      alignItems: 'center',
      marginBottom: outsideMargin * 0.9,
      
    },

    circle: {
      width: widthPercentage(3.2) + heightPercentage(3.2),
      height: widthPercentage(3.2) + heightPercentage(3.2),
      borderRadius: widthPercentage(3.2) + heightPercentage(3.2),
      backgroundColor: '#1CB3F7',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: isRTL ? 0 : outsideMargin,
      marginLeft: isRTL ? outsideMargin : 0,
    },

    stepText: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: textSize * 1.4,
    },

    stepLabel: {
      color: '#A8AABC',
      fontSize: textSize,
    },

    title: {
      fontSize: textSize * 1.2,
      fontWeight: '900',
      color: '#333333',
    },

    progressBg: {
      height: heightPercentage(1),
      backgroundColor: '#78787833',
      borderRadius: widthPercentage(5) + heightPercentage(5),
      overflow: 'hidden',
    },

    progressFill: {
      height: heightPercentage(100),
      backgroundColor: '#1CB3F7',
    },

    desc: {
      color: '#536174',
      fontSize: textSize,
      marginTop: outsideMargin * 0.8,
    },
  });
