import { StyleSheet } from 'react-native';
import { mainpadding, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

const CARD_RADIUS = widthPercentage(4);

export const createModalStyles = (isRTL = false) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.55)',
      justifyContent: 'center',
      paddingHorizontal: widthPercentage(5),
    },
    card: {
      backgroundColor: '#fff7f7',
      borderRadius: CARD_RADIUS,
      paddingHorizontal: mainpadding * 1.1,
      paddingTop: mainpadding * 1.2,
      paddingBottom: mainpadding * 1.1,
      overflow: 'hidden',
    },
    // Covers the whole card while the cover APIs run, so the modal reads as
    // busy instead of frozen and nothing underneath can be tapped.
    submittingOverlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: 'rgba(255, 255, 255, 0.82)',
      alignItems: 'center',
      justifyContent: 'center',
      gap: heightPercentage(1.2),
      borderRadius: CARD_RADIUS,
      zIndex: 2,
    },
    submittingText: {
      fontSize: textSize,
      fontWeight: '600',
      color: '#111827',
      textAlign: 'center',
    },
    headerRow: {
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: widthPercentage(3),
    },
    title: {
      flex: 1,
      fontSize: textSize * 1.35,
      fontWeight: '700',
      color: '#111827',
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },
    subtitle: {
      marginTop: heightPercentage(0.8),
      fontSize: textSize * 0.95,
      color: '#6B7280',
      lineHeight: textSize * 1.45,
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },
    closeButton: {
      padding: widthPercentage(1),
    },
    listContent: {
      marginTop: heightPercentage(2),
      gap: heightPercentage(1),
      paddingBottom: heightPercentage(2),
    },
    coverCard: {
      borderWidth: widthPercentage(0.35),
      borderColor: '#E5E7EB',
      borderRadius: widthPercentage(2.2),
      paddingHorizontal: widthPercentage(1.5),
      paddingVertical: heightPercentage(0.8),
      gap: heightPercentage(1.2),
    },
    coverCardSelected: {
      borderColor: '#1CB3F7',
      backgroundColor: '#FFFFFF',
    },
    coverRow: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'flex-start',
      gap: widthPercentage(3.5),
    },
    iconBox: {
      width: widthPercentage(11),
      height: widthPercentage(11),
      borderRadius: widthPercentage(2.2),
      backgroundColor: '#EFF6FF',
      alignItems: 'center',
      justifyContent: 'center',
    },
    coverTextContainer: {
      flex: 1,
      flexDirection: 'column',
      justifyContent: 'center',
      paddingTop: heightPercentage(0.2),
    },
    coverTitle: {
      fontSize: textSize * 1.05,
      fontWeight: '700',
      color: '#111827',
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },
    coverPrice: {
      marginTop: heightPercentage(0.35),
      fontSize: textSize * 0.92,
      color: '#6B7280',
      lineHeight: textSize * 1.45,
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },
    emptyText: {
      textAlign: 'center',
      color: '#6B7280',
      fontSize: textSize,
      paddingVertical: heightPercentage(2),
    },
    loader: {
      paddingVertical: heightPercentage(3),
    },
    addButton: {
      marginTop: heightPercentage(2.2),
      backgroundColor: '#1CB3F7',
      borderRadius: CARD_RADIUS,
      minHeight: heightPercentage(6),
      width: '100%',
      alignSelf: 'stretch',
    },
    addButtonText: {
      color: '#FFFFFF',
      fontWeight: '700',
      fontSize: textSize * 1.05,
    },
    removeButton: {
      marginTop: heightPercentage(1),
      borderRadius: CARD_RADIUS,
      minHeight: heightPercentage(5.2),
      borderWidth: widthPercentage(0.35),
      borderColor: '#FCA5A5',
      backgroundColor: '#FFFFFF',
    },
    removeButtonText: {
      color: '#DC2626',
      fontWeight: '600',
      fontSize: textSize,
    },
  });
