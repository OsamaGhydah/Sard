import { StyleSheet } from 'react-native';

import { mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

const CARD_RADIUS = widthPercentage(3.5);

export const createStyles = (_theme?: any, isRTL = false) =>
  StyleSheet.create({
    coverageContainer: {
      borderRadius: CARD_RADIUS,
      borderWidth: widthPercentage(0.35),
      borderColor: '#E5E7EB',
      backgroundColor: '#FFFFFF',
      marginTop: outsideMargin,
      paddingHorizontal: mainpadding,
      paddingTop: mainpadding * 1.1,
      paddingBottom: mainpadding * 1.2,
      width: '100%',
    },

    sectionTitle: {
      fontSize: textSize * 1.15,
      fontWeight: '700',
      color: '#111827',
      marginBottom: heightPercentage(1),
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    listItem: {
      alignItems: 'flex-start',
      gap: widthPercentage(3.5),
      paddingVertical: heightPercentage(1.1),
    },

    iconBox: {
      width: widthPercentage(11),
      height: widthPercentage(11),
      borderRadius: widthPercentage(2.2),
      alignItems: 'center',
      justifyContent: 'center',
    },

    iconBoxBlue: {
      backgroundColor: '#EFF6FF',
    },
    iconBoxOrange: {
      backgroundColor: '#FFF7ED',
    },
    iconBoxGreen: {
      backgroundColor: '#ECFDF5',
    },

    listItemTextContainer: {
      flex: 1,
      flexDirection: 'column',
      justifyContent: 'center',
      paddingTop: heightPercentage(0.2),
    },

    listItemTitle: {
      fontSize: textSize * 1.05,
      fontWeight: '700',
      color: '#111827',
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    listItemDesc: {
      fontSize: textSize * 0.92,
      color: '#6B7280',
      marginTop: heightPercentage(0.35),
      lineHeight: textSize * 1.45,
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    optionalButton: {
      marginTop: heightPercentage(1.4),
      alignItems: 'center',
      justifyContent: 'center',
      gap: widthPercentage(2),
      paddingVertical: heightPercentage(1.5),
      borderRadius: CARD_RADIUS,
      borderWidth: widthPercentage(0.35),
      borderColor: '#1CB3F7',
      backgroundColor: '#FFFFFF',
      alignSelf:'center',
      minWidth: widthPercentage(55),
    },

    optionalButtonText: {
      fontSize: textSize * 1.05,
      fontWeight: '600',
      color: '#1CB3F7',
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    loader: {
      marginVertical: heightPercentage(2),
    },

    emptyStateText: {
      fontSize: textSize * 0.95,
      color: '#6B7280',
      paddingVertical: heightPercentage(1),
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },

    deleteButton: {
      padding: widthPercentage(1.5),
      marginTop: heightPercentage(0.2),
    },
  });
