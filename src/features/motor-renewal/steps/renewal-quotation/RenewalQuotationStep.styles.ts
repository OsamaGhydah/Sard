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
const ICON_TILE_BG = '#E8F4FC';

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
    coverageBadge: {
      alignSelf: 'center',
      alignItems: 'center',
      paddingHorizontal: widthPercentage(4),
      paddingVertical: heightPercentage(0.7),
      borderRadius: widthPercentage(5),
      backgroundColor: '#F3F4F6',
      gap: widthPercentage(2),
    },
    coverageBadgeText: {
      fontSize: smallTextSize,
      fontWeight: '600',
      color: MUTED,
    },
    quotationRef: {
      fontSize: textSize,
      fontWeight: '600',
      color: MUTED,
      textAlign: 'center',
      marginTop: outsideMargin,
    },
    price: {
      fontSize: textSize * 2,
      fontWeight: '700',
      color: Colors.black,
      marginTop: heightPercentage(0.5),
      textAlign: 'center',
    },
    priceCaption: {
      fontSize: smallTextSize,
      color: MUTED,
      textAlign: 'center',
      marginTop: heightPercentage(0.3),
    },
    sectionTitle: {
      fontSize: textSize,
      fontWeight: '700',
      color: Colors.black,
      marginBottom: outsideMargin * 0.6,
      textAlign: isRTL ? 'right' : 'left',
    },
    discountLabel: {
      fontSize: smallTextSize,
      color: MUTED,
      marginBottom: heightPercentage(0.6),
      textAlign: isRTL ? 'right' : 'left',
    },
    promoInput: {
      borderWidth: 1,
      borderColor: BORDER,
      borderRadius: widthPercentage(2),
      paddingHorizontal: widthPercentage(3),
      paddingVertical: heightPercentage(1.2),
      fontSize: textSize,
      color: Colors.black,
      textAlign: isRTL ? 'right' : 'left',
    },
    offersBox: {
      marginTop: outsideMargin * 0.8,
      backgroundColor: '#F5FAFF',
      borderRadius: widthPercentage(2),
      paddingVertical: heightPercentage(1),
      paddingHorizontal: widthPercentage(2),
    },
    offersText: {
      fontSize: smallTextSize,
      color: MUTED,
    },
    coverageRow: {
      alignItems: 'flex-start',
      marginBottom: outsideMargin * 0.9,
    },
    iconTile: {
      width: widthPercentage(10),
      height: widthPercentage(10),
      borderRadius: widthPercentage(2.5),
      backgroundColor: ICON_TILE_BG,
      justifyContent: 'center',
      alignItems: 'center',
      marginEnd: widthPercentage(3),
    },
    coverageTextCol: {
      flex: 1,
    },
    coverageItemTitle: {
      fontSize: textSize * 0.95,
      fontWeight: '700',
      color: Colors.black,
      textAlign: isRTL ? 'right' : 'left',
    },
    coverageItemDesc: {
      fontSize: smallTextSize,
      color: MUTED,
      marginTop: heightPercentage(0.2),
      textAlign: isRTL ? 'right' : 'left',
    },
    addCoversBtn: {
      backgroundColor: Colors.white,
      width: '100%',
      paddingHorizontal: mainpadding,
      borderWidth: widthPercentage(0.4),
      borderColor: '#1CB3F7',
      elevation: 0,
      shadowOpacity: 0,
      borderRadius: widthPercentage(2.5),
      marginTop: outsideMargin * 0.5,
    },
    addCoversContent: {
      alignItems: 'center',
      gap: widthPercentage(2),
    },
    addCoversBtnText: {
      color: '#1CB3F7',
      fontWeight: '600',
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
