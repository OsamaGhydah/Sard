import { StyleSheet } from 'react-native';
import {
  borderRadius,
  insideMargin,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { widthPercentage } from '@/shared/utils/dimensions';

export const modalOptionsFontSize = 20;

export const createStyles = (Colors: any) =>
  StyleSheet.create({
    mainContainer: {
    },

    topView: {},

    title: {},

    infoView: {},

    buttonsContainer: {},

    iconContainer: {
      width: '12%',
      alignItems: 'center',
      justifyContent: 'center',
    },

    pdfBadge: {
      backgroundColor: '#FF4D4F',
      paddingHorizontal: 6,
      paddingVertical: insideMargin,
      borderRadius: borderRadius,
    },

    pdfText: {
      color: '#fff',
      fontSize: textSize,
    },

    fileInfo: {
      width: '60%',
    },

    fileName: {
      fontWeight: '600',
      fontSize: textSize,
      marginBottom: insideMargin * 0.5,
    },

    fileMeta: {
      fontSize: textSize * 0.7,
      color: '#8C8C8C',
    },

    actionsContainer: {
      width: '28%',
      justifyContent: 'flex-end',
    },

    actionIcon: {
      marginHorizontal: insideMargin,
    },

    deleteIcon: {
      color: Colors.red,
      fontSize: textSize,
    },

    addMoreButton: {
      marginTop: outsideMargin,
    },

    modalBackdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0,0,0,0.4)',
    },

    modalContainer: {
      backgroundColor: Colors.white,
      padding: mainpadding,
      borderTopLeftRadius: borderRadius,
      borderTopRightRadius: borderRadius,
    },

    closeBtn: {
      alignSelf: 'flex-end',
    },

    closeText: {
      fontSize: textSize,
    },

    modalTitle: {
      textAlign: 'center',
      fontSize: textSize,
      fontWeight: '600',
      marginBottom: outsideMargin,
    },

    actionsRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },

    actionBtn: {
      alignItems: 'center',
    },

    actionText: {
      marginTop: insideMargin,
      fontSize: textSize * 0.8,
    },

    fileCard: {
      backgroundColor: '#F7F9FC',
      borderRadius: borderRadius,
      padding: mainpadding * 0.75,
      marginBottom: insideMargin,
      // ← حذفنا maxWidth
    },

    fileRow: {
      alignItems: 'center',
      gap: widthPercentage(2), // ← أضفنا gap
    },

    filesList: {
      backgroundColor: 'transparent', // ← من red لـ transparent
      alignSelf: 'center',
      paddingVertical: insideMargin,
      borderRadius: borderRadius,
      marginBottom: insideMargin,
    },
  });
