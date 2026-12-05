import { StyleSheet } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import {
  mainpadding,
  outsideMargin,
  smallTextSize,
  textSize,
} from '@/shared/theme/globalStyles';

const BORDER = '#E5E7EB';
const MUTED = '#6B7280';
const TILE_BG = '#F7F8FA';

export const createStyles = (isRTL: boolean) =>
  StyleSheet.create({
    root: {
      flex: 1,
      paddingBottom: heightPercentage(4),
    },
    card: {
      backgroundColor: Colors.white,
      borderRadius: widthPercentage(2.5),
      padding: outsideMargin * 1.2,
      marginBottom: outsideMargin,
      borderWidth: 1,
      borderColor: BORDER,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    sectionTitle: {
      fontSize: textSize,
      fontWeight: '700',
      color: Colors.black,
      marginBottom: outsideMargin,
      textAlign: isRTL ? 'right' : 'left',
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    gridCell: {
      width: '48%',
      marginBottom: outsideMargin * 0.8,
    },
    gridCellFull: {
      width: '100%',
    },
    tile: {
      backgroundColor: TILE_BG,
      borderRadius: widthPercentage(2),
      paddingVertical: outsideMargin * 0.7,
      paddingHorizontal: outsideMargin * 0.8,
    },
    label: {
      fontSize: smallTextSize,
      color: MUTED,
      textAlign: isRTL ? 'right' : 'left',
    },
    value: {
      fontSize: textSize,
      fontWeight: '600',
      color: Colors.black,
      marginTop: heightPercentage(0.3),
      textAlign: isRTL ? 'right' : 'left',
    },
    inlineRow: {
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: outsideMargin * 0.6,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: BORDER,
    },
    inlineRowLast: {
      borderBottomWidth: 0,
    },
    inlineValue: {
      fontSize: textSize,
      fontWeight: '600',
      color: Colors.black,
      textAlign: isRTL ? 'left' : 'right',
    },
    actions: {
      marginTop: outsideMargin,
      gap: heightPercentage(2),
    },
    primaryBtn: {
      width: '100%',
      paddingHorizontal: mainpadding,
      backgroundColor: '#1CB3F7',
      elevation: 0,
      shadowOpacity: 0,
      borderRadius: widthPercentage(2.5),
      boxShadow: '0px 3px 10px 1px rgba(30, 159, 218, 0.58)',
    },
    secondaryBtn: {
      backgroundColor: Colors.white,
      width: '100%',
      paddingHorizontal: mainpadding,
      borderWidth: widthPercentage(0.5),
      borderColor: BORDER,
      elevation: 0,
      shadowOpacity: 0,
      borderRadius: widthPercentage(2.5),
    },
    secondaryBtnText: {
      color: Colors.black,
      fontWeight: '600',
    },
  });

export type VehicleInformationStyles = ReturnType<typeof createStyles>;
