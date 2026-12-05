import { StyleSheet } from 'react-native';
import { widthPercentage } from '@/shared/utils/dimensions';
import {
  headerHeight,
  mainpadding,
  smallTextSize,
} from '@/shared/theme/globalStyles';

const BUTTON_SIZE = widthPercentage(10);

export const createStyles = (theme: any) =>
  StyleSheet.create({
    // Fixed height + two flex sides: screens that pass their own
    // leftComponent / rightComponent with width/height '100%' still fit.
    header: {
      height: headerHeight,
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: widthPercentage(3),
      paddingHorizontal: mainpadding,
    },
    actions: {
      height: '100%',
      alignItems: 'center',
      gap: widthPercentage(2),
    },
    brandSide: {
      flex: 1,
      height: '100%',
      flexDirection: 'row',
      alignItems: 'center',
    },
    logo: {
      width: widthPercentage(36),
      height: widthPercentage(9),
    },
    languageButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: widthPercentage(2),
      height: BUTTON_SIZE,
      paddingHorizontal: widthPercentage(3.5),
      borderRadius: 100,
      borderWidth: 1,
      borderColor: '#E3E8EE',
      backgroundColor: theme.white,
    },
    languageText: {
      fontSize: smallTextSize,
      color: theme.primary,
    },
    iconButton: {
      width: BUTTON_SIZE,
      height: BUTTON_SIZE,
      borderRadius: 100,
      borderWidth: 1,
      borderColor: '#E3E8EE',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.white,
    },
    // Back + title, on the brand side.
    titleRow: {
      flex: 1,
      alignItems: 'center',
      gap: widthPercentage(3),
    },
    backButton: {
      width: BUTTON_SIZE,
      height: BUTTON_SIZE,
      borderRadius: 100,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceTint,
    },
    title: {
      flexShrink: 1,
      fontSize: smallTextSize * 1.15,
      fontWeight: 'bold',
      color: theme.primary,
    },
  });
