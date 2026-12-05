import { StyleSheet } from 'react-native';

import { mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export const createStyles = (theme?: any, isRTL?: any) =>
  StyleSheet.create({
    coverageContainer: {
      width: '100%',
      borderRadius: widthPercentage(7),
      borderWidth: widthPercentage(0.6),
      borderColor: '#fff',
      marginVertical: outsideMargin * 1.3,
      boxShadow: '0px 3px 6px 1px rgba(0, 0, 0, 0.2)',
      alignItems: isRTL ? 'flex-end' : 'flex-start',
      paddingInline: mainpadding,
      paddingTop: mainpadding * 0.7,
      paddingBottom: mainpadding * 1,
    },

    coverageTitle: {
      fontSize: textSize * 1.2,
      fontWeight: 'bold',
    },

    listItem: {
      paddingVertical: mainpadding * 0.4,
      gap: widthPercentage(6),
      marginVertical: heightPercentage(0.8),
    },

    checkIcon: {
      backgroundColor: '#EFF6FF',
      borderRadius: widthPercentage(4),
      borderWidth: widthPercentage(0.6),
      borderColor: 'transparent',
      paddingInline: mainpadding * 0.5,
      paddingVertical: mainpadding * 0.5,
    },

    listItemTextContainer: {
      flexDirection: 'column',
      justifyContent: 'space-between',
      maxWidth: '80%',
    },
    listItemTitle: {
      fontSize: textSize * 1.05,
      fontWeight: 'bold',
    },
    listItemDesc: {
      color: '#4A5565',
    },
  });
