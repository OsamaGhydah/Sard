import { StyleSheet } from 'react-native';

import {
  borderRadius,
  headerSize,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { widthPercentage } from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    coverageTitleContainer: {
      marginBottom: outsideMargin,
    },
    coverageTitle: {
      fontSize: textSize * 1.2,
    },
    durationText: {
      fontSize: headerSize * 1.2,
      marginBottom: outsideMargin,
      fontWeight: 'bold',
    },
    container: {
      position: 'relative',
    },
    tooltip: {
      width: '100%',
    },
    tooltipText: {
      fontSize: textSize,
    },
    card: {
      width: '100%',
      backgroundColor: Colors.white,
      borderRadius: borderRadius,
      borderWidth: widthPercentage(0.35),
      borderColor: '#E5E7EB',
      padding: mainpadding,
      marginBottom: outsideMargin,
    },
    fieldMainContainer: {
      width: widthPercentage(100),
      maxWidth: '100%',
      alignSelf: 'stretch',
    },
  });
