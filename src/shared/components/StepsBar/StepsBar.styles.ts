// StepsBar.Style.ts (READY TO PASTE)
import { StyleSheet } from 'react-native';
import {
  borderWidth,
  insideMargin,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { widthPercentage } from '@/shared/utils/dimensions';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    wrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: outsideMargin * 2,
    },

    arrowBtn: {
      padding: insideMargin,
      zIndex: 10,
    },

    disabledArrow: {},

    middle: {
      flex: 1,
    },

    middleContent: {
      paddingHorizontal: insideMargin, // prevents feeling under arrows
    },

    container: {
      flexDirection: 'row',
      alignItems: 'center',
    },

    stepWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
    },

    circle: {
      width: widthPercentage(6),
      height: widthPercentage(6),
      borderRadius: widthPercentage(180),
      borderWidth: borderWidth,
      borderColor: '#3f51ff',
      backgroundColor: '#fff',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2, // above the line
    },

    activeCircle: {
      backgroundColor: '#3f51ff',
    },

    completedCircle: {
      backgroundColor: '#3f51ff',
    },

    line: {
      height: 2,
      borderRadius: 2,
      backgroundColor: '#ccd3dd',
      zIndex: 1,
    },

    lineCompleted: {
      backgroundColor: '#3f51ff',
    },

    textStyle: {
      fontSize: textSize * 0.8,
      color: theme?.primary,
    },

    activeTextStyle: {
      color: theme?.white,
    },
  });