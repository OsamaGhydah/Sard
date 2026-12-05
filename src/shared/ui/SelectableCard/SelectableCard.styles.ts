import { StyleSheet } from 'react-native';

import { mainpadding, outsideMargin } from '@/shared/theme/globalStyles';
import { widthPercentage } from '@/shared/utils/dimensions';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      paddingInline: mainpadding,
      paddingVertical: mainpadding * 1.5,
      borderRadius: widthPercentage(3.5),
      borderWidth: widthPercentage(0.6),
      borderColor: '#ccc',
      marginBottom: outsideMargin * 1.3,
      alignItems: 'center',
    },

    selectedCard: {
      borderColor: '#1CB3F7',
      backgroundColor: '#EAF6FD',
    },

    title: {
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 6,
      color: '#1CB3F7',
    },

    selectedTitle: {
      color: '#1CB3F7',
    },

    desc: {
      fontSize: 14,
      color: '#444',
    },

    radio: {
      width: 36,
      height: 36,
      borderRadius: 18,
      borderWidth: 2,
      borderColor: '#ccc',
      justifyContent: 'center',
      alignItems: 'center',
    },

    radioSelected: {
      backgroundColor: '#1CB3F7',
      borderColor: '#1CB3F7',
    },

    check: {
      color: 'white',
      fontSize: 18,
      fontWeight: 'bold',
    },
  });
