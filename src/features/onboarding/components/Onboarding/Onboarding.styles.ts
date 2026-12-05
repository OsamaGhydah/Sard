import { StyleSheet } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import {
  headerSize,
  smallTextSize,
  textSize,
} from '@/shared/theme/globalStyles';

const BUTTON_HEIGHT = heightPercentage(6.2);
const RADIUS = widthPercentage(4);

export const createStyles = (theme: any) =>
  StyleSheet.create({
    content: {
      flexGrow: 1,
      justifyContent: 'space-between',
    },
    image: {
      width: '100%',
      height: heightPercentage(38),
      borderRadius: RADIUS,
      backgroundColor: theme.surfaceTint,
    },
    title: {
      marginTop: heightPercentage(2.5),
      fontSize: headerSize * 1.25,
      fontWeight: 'bold',
      color: theme.primary,
    },
    highlight: {
      color: theme.secondary,
    },
    description: {
      marginTop: heightPercentage(1.2),
      fontSize: smallTextSize * 1.1,
      lineHeight: smallTextSize * 1.9,
      color: theme.textMuted,
    },
    textRTL: { textAlign: 'right', writingDirection: 'rtl' },
    textLTR: { textAlign: 'left', writingDirection: 'ltr' },
    footer: {
      paddingTop: heightPercentage(3),
      gap: heightPercentage(1.5),
    },
    dots: {
      justifyContent: 'center',
      alignItems: 'center',
      gap: widthPercentage(1.5),
      marginBottom: heightPercentage(1),
    },
    dot: {
      width: widthPercentage(1.8),
      height: widthPercentage(1.8),
      borderRadius: 100,
      backgroundColor: '#D5DCE4',
    },
    dotActive: {
      width: widthPercentage(5),
      backgroundColor: theme.primary,
    },
    primaryButton: {
      height: BUTTON_HEIGHT,
      borderRadius: RADIUS * 0.6,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.primary,
    },
    primaryButtonText: {
      textAlign: 'center',
      fontSize: textSize,
      color: theme.white,
    },
    outlineButton: {
      height: BUTTON_HEIGHT,
      borderRadius: RADIUS * 0.6,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: '#D5DCE4',
      backgroundColor: theme.white,
    },
    outlineButtonText: {
      textAlign: 'center',
      fontSize: textSize,
      color: theme.primary,
    },
    linkButton: {
      alignSelf: 'center',
      paddingVertical: heightPercentage(0.8),
      paddingHorizontal: widthPercentage(4),
    },
    linkText: {
      textAlign: 'center',
      fontSize: smallTextSize * 1.1,
      color: theme.secondary,
    },
  });
