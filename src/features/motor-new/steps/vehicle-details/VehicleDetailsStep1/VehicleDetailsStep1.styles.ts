import { StyleSheet } from 'react-native';

import { mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    coverageTitleContainer: {
      marginBottom: outsideMargin,
    },
    coverageTitle: {
      fontSize: textSize * 1.2,
    },
    primaryNextBtn: {
      width: '100%',
      paddingInline: mainpadding,
      marginVertical: outsideMargin,
      backgroundColor: '#1CB3F7',
      elevation: 0,
      shadowOpacity: 0,
      boxShadow: '0px 3px 10px 1px rgba(30, 159, 218, 0.58)',
    },
    secondaryBtn: {
      backgroundColor: 'white',
      width: '100%',
      paddingHorizontal: mainpadding,
      borderWidth: widthPercentage(0.5),
      borderColor: '#E5E7EB',
      elevation: 0,
      fontSize: textSize,
    },
    infoBanner: {
      backgroundColor: '#1CB3F71A',
      paddingHorizontal: mainpadding,
      paddingVertical: mainpadding * 0.5,
      borderRadius: widthPercentage(1) + heightPercentage(1),
      marginBottom: outsideMargin,
    },
    infoBannerText: {
      color: '#000',
      fontSize: textSize,
      textAlign: 'center',
    },
  });
