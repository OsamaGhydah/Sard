import { StyleSheet } from 'react-native';

import {
  borderRadius,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';

export const createStyles = (isRTL: boolean) =>
  StyleSheet.create({
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: 'rgba(0,0,0,0.45)',
    },
    centerWrap: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: widthPercentage(4),
      paddingVertical: heightPercentage(2),
    },
    card: {
      width: '100%',
      maxHeight: heightPercentage(88),
      backgroundColor: Colors.white,
      borderRadius: borderRadius,
      borderWidth: widthPercentage(0.35),
      borderColor: '#E5E7EB',
      paddingHorizontal: mainpadding,
      paddingTop: mainpadding,
      paddingBottom: mainpadding,
      shadowColor: '#000',
      shadowOpacity: 0.1,
      shadowOffset: { width: 0, height: 6 },
      shadowRadius: 14,
      elevation: 6,
    },
    headerRow: {
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: outsideMargin,
      gap: widthPercentage(2),
    },
    title: {
      flex: 1,
      flexShrink: 1,
      fontSize: textSize * 1.05,
      fontWeight: '700',
      color: Colors.black,
      textAlign: isRTL ? 'right' : 'left',
    },
    closeHit: {
      padding: widthPercentage(1.5),
    },
    /** Bounded height so the form scrolls inside the modal instead of growing past the screen. */
    scroll: {
      width: '100%',
      maxHeight: heightPercentage(58),
    },
    scrollContent: {
      paddingBottom: heightPercentage(2),
    },
  });
