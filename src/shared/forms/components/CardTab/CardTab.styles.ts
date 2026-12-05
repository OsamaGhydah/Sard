import { StyleSheet } from 'react-native';
import { heightPercentage as hp } from '@/shared/utils/dimensions';
import { borderRadius, borderWidth, headerSize, mainpadding } from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({

    container: {
      backgroundColor: theme?.white || '#FFFFFF',
      borderRadius: borderRadius,
      padding: mainpadding,
      marginVertical: hp(1),
      width: '100%',

      borderWidth: borderWidth*0.5,
      borderColor: theme?.lightTernary || '#ebe7e5',

      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },

    header: {
      marginBottom: hp(1.5),
    },

    title: {
      fontSize: headerSize*1.2,
      fontWeight: 'bold',
      color: theme?.black || '#000000',
    },

    content: {
      marginTop: hp(0.5),
    },

  });