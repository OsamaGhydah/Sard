import { StyleSheet } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { mainpadding, textSize } from '@/shared/theme/globalStyles';

export const bubbleSize = widthPercentage(7.5) + heightPercentage(3.5);

export const createStyles = (theme: typeof Colors, isRTL: boolean, bottomOffset: number) =>
  StyleSheet.create({
    container: {
      position: 'absolute',
      bottom: bottomOffset,
      ...(isRTL ? { left: mainpadding } : { right: mainpadding }),
      zIndex: 999,
      elevation: 999,
    },
    button: {
      width: bubbleSize,
      height: bubbleSize,
      borderRadius: bubbleSize / 2,
      backgroundColor: theme.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: 'rgba(255,255,255,0.35)',
      shadowColor: theme.primary,
      shadowOpacity: 0.35,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 3 },
      elevation: 6,
    },
    modalHeader: {
      paddingHorizontal: mainpadding,
      paddingVertical: heightPercentage(1.5),
      borderBottomWidth: 1,
      borderBottomColor: theme.darkTernary,
      alignItems: isRTL ? 'flex-start' : 'flex-end',
    },
    closeButton: {
      fontSize: textSize,
      color: theme.primary,
      fontWeight: 'bold',
    },
    skeletonOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 10,
      backgroundColor: theme.white,
    },
    screen: {
      flex: 1,
      backgroundColor: theme.white,
    },
    webViewContainer: {
      flex: 1,
    },
    webView: {
      flex: 1,
    },
  });
