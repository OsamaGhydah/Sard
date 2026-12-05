import { StyleSheet } from 'react-native';

import {
  borderRadius,
  headerSize,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    container: {
      minHeight: heightPercentage(70),
      paddingBottom: outsideMargin * 2,
    },
    card: {
      width: '100%',
      backgroundColor: Colors.white,
      borderRadius: borderRadius,
      borderWidth: 1,
      borderColor: '#EEF0F3',
      padding: mainpadding * 1.2,
      marginTop: outsideMargin * 1.5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    cardTitle: {
      fontSize: headerSize * 1.2,
      fontWeight: 'bold',
      color: Colors.black,
      marginBottom: heightPercentage(1.5),
    },
    fieldMainContainer: {
      width: '100%',
      alignSelf: 'stretch',
    },
    primaryButton: {
      width: '100%',
      borderRadius: 14,
      marginTop: outsideMargin * 1.5,
      backgroundColor: '#1CB3F7',
      elevation: 0,
      shadowOpacity: 0,
      boxShadow: '0px 3px 10px 1px rgba(30, 159, 218, 0.58)',
    },
    secondaryButton: {
      width: '100%',
      borderRadius: 14,
      marginTop: heightPercentage(1.5),
      backgroundColor: Colors.white,
      borderWidth: widthPercentage(0.5),
      borderColor: '#E5E7EB',
      elevation: 0,
      shadowOpacity: 0,
    },
    emptyText: {
      fontSize: textSize,
      color: Colors.gray,
      paddingVertical: heightPercentage(1),
    },
    documentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: heightPercentage(1.2),
    },
    documentRowDivider: {
      borderTopWidth: 1,
      borderTopColor: '#F1F2F4',
    },
    documentInfo: {
      flex: 1,
      marginHorizontal: widthPercentage(3),
    },
    documentName: {
      fontSize: textSize,
      color: Colors.black,
    },
    documentMeta: {
      fontSize: textSize * 0.8,
      color: '#9CA3AF',
      marginTop: heightPercentage(0.4),
    },
    documentAction: {
      padding: widthPercentage(1.5),
    },
    dots: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: widthPercentage(1.5),
      marginTop: heightPercentage(1.5),
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#D1D5DB',
    },
    dotActive: {
      backgroundColor: Colors.primary,
    },
    footer: {
      marginTop: heightPercentage(3),
    },
  });
