import { StyleSheet } from 'react-native';
import { widthPercentage, heightPercentage } from '@/shared/utils/dimensions';
import { insideMargin } from '@/shared/theme/globalStyles';

export const createStyles = (Colors: any) =>
  StyleSheet.create({
    card: {
      marginHorizontal: insideMargin,
      marginTop: insideMargin,
      paddingVertical: insideMargin * 1.1,
      paddingHorizontal: insideMargin * 1.1,
      borderRadius: widthPercentage(4.2),
      backgroundColor: Colors.white,

      // shadow like design (soft)
      shadowColor: '#000',
      shadowOpacity: 0.08,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },

    titleRow: {
      width: '100%',
      alignItems: 'center',
    },

    icon: {
      marginTop: heightPercentage(0.1),
    },

    branchTitle: {
      flex: 1,
      fontSize: widthPercentage(3.8),
      fontWeight: '700',
      color: Colors.primary,
    },

    details: {
      marginTop: insideMargin * 0.9,
    },

    detailRow: {
      alignItems: 'center',
      marginTop: insideMargin * 0.55,
    },

    detailLabel: {
      fontSize: widthPercentage(3.1),
      color: Colors.gray, // matches the light text on the left screenshot
    },

    colon: {
      fontSize: widthPercentage(3.1),
      color: Colors.gray,
      marginHorizontal: insideMargin * 0.5,
    },

    detailValue: {
      flex: 1,
      fontSize: widthPercentage(3.1),
      color: Colors.gray,
    },

    phonePress: {
  flex: 1,
},

phoneValue: {
  fontSize: widthPercentage(3.1),
  color: Colors.primary,            // indicator واضح
  textDecorationLine: 'underline',  // indicator واضح
  fontWeight: '600',
},
  });
