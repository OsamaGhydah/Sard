import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

const BORDER = '#E5E7EB';
const MUTED = '#6B7280';
const ICON_TILE_BG = '#E8F4FC';

export const createStyles = (_theme?: any) =>
  StyleSheet.create<MedicalQuotationStyles>({
    root: {
      flex: 1,
      paddingBottom: outsideMargin * 2.5,
    },
    card: {
      backgroundColor: Colors.white,
      borderRadius: widthPercentage(2),
      padding: outsideMargin * 1.2,
      marginBottom: outsideMargin,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
      borderWidth: 1,
      borderColor: BORDER,
    },
    quotationInner: {
      alignItems: 'center',
    },
    quotationRef: {
      fontSize: 14,
      fontWeight: '500',
      color: MUTED,
      textAlign: 'center',
    },
    price: {
      fontSize: 28,
      fontWeight: '700',
      color: Colors.black,
      marginTop: 8,
      textAlign: 'center',
    },
    insuranceBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      marginTop: 14,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: '#F3F4F6',
      gap: 8,
    },
    insuranceBadgeText: {
      fontSize: 13,
      fontWeight: '600',
      color: MUTED,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: Colors.black,
      marginBottom: outsideMargin,
    },
    tripRow: {
      alignItems: 'stretch',
      justifyContent: 'space-between',
      paddingVertical: 2,
    },
    tripCol: {
      flex: 1,
      alignItems: 'center',
      gap: 10,
    },
    tripDivider: {
      width: StyleSheet.hairlineWidth,
      backgroundColor: BORDER,
      marginHorizontal: 10,
    },
    iconTile: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: ICON_TILE_BG,
      justifyContent: 'center',
      alignItems: 'center',
    },
    tripTextCol: {
      flex: 1,
      justifyContent: 'center',
    },
    tripLabel: {
      fontSize: textSize * .8,
      fontWeight: '700',
      color: Colors.black,
    },
    tripValue: {
      fontSize: textSize,
      fontWeight: '400',
      color: MUTED,
    },
    tripValueRTL: {
      textAlign: 'right',
      writingDirection: 'rtl',
    },
    coverageList: {
      marginBottom: 0,
    },
    coverageRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: outsideMargin * 0.9,
    },
    coverageRowLast: {
      marginBottom: 0,
    },
    checkTile: {
      width: 36,
      height: 36,
      borderRadius: 8,
      backgroundColor: ICON_TILE_BG,
      justifyContent: 'center',
      alignItems: 'center',
      marginEnd: 12,
    },
    checkMark: {
      color: Colors.primary,
      fontSize: 16,
      fontWeight: '700',
    },
    coverageItemText: {
      flex: 1,
      fontSize: 14,
      fontWeight: '500',
      color: MUTED,
      lineHeight: 20,
    },
    actions: {
      marginTop: outsideMargin,
      gap: heightPercentage(2),
    },
    buyBtn: {
      width: '100%',
      paddingHorizontal: mainpadding,
      backgroundColor: '#1CB3F7',
      elevation: 0,
      shadowOpacity: 0,
      borderRadius: widthPercentage(2.5),
      boxShadow: '0px 3px 10px 1px rgba(30, 159, 218, 0.58)',
    },
    backBtn: {
      backgroundColor: Colors.white,
      width: '100%',
      paddingHorizontal: mainpadding,
      borderWidth: widthPercentage(0.5),
      borderColor: BORDER,
      elevation: 0,
      shadowOpacity: 0,
      borderRadius: widthPercentage(2.5),
    },
    backBtnText: {
      color: Colors.black,
      fontWeight: '600',
    },
    paymentBlockContainer: {
      marginTop: 10,
    },
    paymentBlockText: {
      color: Colors.red,
      fontSize: 12,
    },
  });

export type MedicalQuotationStyles = {
  root: ViewStyle;
  card: ViewStyle;
  quotationInner: ViewStyle;
  quotationRef: TextStyle;
  price: TextStyle;
  insuranceBadge: ViewStyle;
  insuranceBadgeText: TextStyle;
  sectionTitle: TextStyle;
  tripRow: ViewStyle;
  tripCol: ViewStyle;
  tripDivider: ViewStyle;
  iconTile: ViewStyle;
  tripTextCol: ViewStyle;
  tripLabel: TextStyle;
  tripValue: TextStyle;
  tripValueRTL: TextStyle;
  coverageList: ViewStyle;
  coverageRow: ViewStyle;
  coverageRowLast: ViewStyle;
  checkTile: ViewStyle;
  checkMark: TextStyle;
  coverageItemText: TextStyle;
  actions: ViewStyle;
  buyBtn: ViewStyle;
  backBtn: ViewStyle;
  backBtnText: TextStyle;
  paymentBlockContainer: ViewStyle;
  paymentBlockText: TextStyle;
};
