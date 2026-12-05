import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { mainpadding, outsideMargin } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export type PricesAndBenefitsStyles = {
  rootFlex: ViewStyle;
  actionsFooter: ViewStyle;
  totalPremiumRow: ViewStyle;
  memberTextCol: ViewStyle;
  memberTextColRTL: ViewStyle;
  outpatientMark: TextStyle;
  continueBtn: ViewStyle;
  backBtn: ViewStyle;
  backBtnText: TextStyle;
  card: ViewStyle;
  premiumCardInner: ViewStyle;
  premiumLabel: TextStyle;
  totalPremium: TextStyle;
  coverageBadge: ViewStyle;
  coverageBadgeText: TextStyle;
  cardTitleRow: ViewStyle;
  cardTitleRowRTL: ViewStyle;
  cardTitle: TextStyle;
  cardTitleMeta: TextStyle;
  sectionTitleOnly: TextStyle;
  memberRow: ViewStyle;
  memberRowLast: ViewStyle;
  memberRowRTL: ViewStyle;
  memberName: TextStyle;
  memberNameRTL: TextStyle;
  memberMeta: TextStyle;
  memberMetaRTL: TextStyle;
  memberMetaRow: ViewStyle;
  memberMetaRowRTL: ViewStyle;
  memberMetaGroup: ViewStyle;
  memberMetaSeparator: TextStyle;
  memberPrice: TextStyle;
  memberPriceRow: ViewStyle;
  coverageRow: ViewStyle;
  coverageIconWrap: ViewStyle;
  coverageTextBlock: ViewStyle;
  coverageTitle: TextStyle;
  coverageDesc: TextStyle;
};

export const createStyles = (_theme?: any): PricesAndBenefitsStyles =>
  StyleSheet.create<PricesAndBenefitsStyles>({
    rootFlex: { flex: 1 },
    actionsFooter: {
      marginTop: outsideMargin,
      gap: heightPercentage(2),
    },
    totalPremiumRow: {
      alignItems: 'center',
      gap: widthPercentage(2),
    },
    memberTextCol: { flex: 1, paddingEnd: 8 },
    memberTextColRTL: { alignItems: 'flex-end' },
    outpatientMark: { fontSize: 16, fontWeight: '700' as const },
    continueBtn: {
      width: '100%',
      paddingHorizontal: mainpadding,
      backgroundColor: '#1CB3F7',
      elevation: 0,
      shadowOpacity: 0,
      borderRadius: widthPercentage(2.5),
    },
    backBtn: {
      backgroundColor: Colors.white,
      width: '100%',
      paddingHorizontal: mainpadding,
      borderWidth: widthPercentage(0.5),
      borderColor: '#E5E7EB',
      elevation: 0,
      shadowOpacity: 0,
      borderRadius: widthPercentage(2.5),
    },
    backBtnText: { color: Colors.black, fontWeight: '600' as const },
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
      borderColor: '#E5E7EB',
    },
    premiumCardInner: {
      alignItems: 'center',
    },
    premiumLabel: {
      fontSize: 14,
      fontWeight: '500',
      color: '#6B7280',
      marginBottom: 6,
    },
    totalPremium: {
      fontSize: 28,
      fontWeight: '700',
      color: Colors.black,
    },
    coverageBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      marginTop: 12,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: '#E8F1F8',
      gap: 8,
    },
    coverageBadgeText: {
      fontSize: 13,
      fontWeight: '600',
      color: '#2563A8',
    },
    cardTitleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: outsideMargin,
    },
    cardTitleRowRTL: {
      flexDirection: 'row-reverse',
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: Colors.black,
    },
    cardTitleMeta: {
      fontSize: 13,
      fontWeight: '500',
      color: '#6B7280',
    },
    sectionTitleOnly: {
      fontSize: 16,
      fontWeight: '700',
      color: Colors.black,
      marginBottom: outsideMargin,
    },
    memberRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: outsideMargin * 0.75,
      borderBottomWidth: 1,
      borderBottomColor: '#F3F4F6',
    },
    memberRowRTL: {
      flexDirection: 'row-reverse',
    },
    memberRowLast: {
      borderBottomWidth: 0,
    },
    memberName: {
      fontSize: 15,
      fontWeight: '700',
      color: Colors.black,
    },
    memberNameRTL: {
      textAlign: 'right',
      writingDirection: 'rtl',
    },
    memberMeta: {
      fontSize: 12,
      color: '#6B7280',
      marginTop: 4,
    },
    memberMetaRTL: {
      textAlign: 'right',
      writingDirection: 'rtl',
    },
    memberMetaRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      marginTop: 4,
      columnGap: 6,
      rowGap: 2,
    },
    memberMetaRowRTL: {
      justifyContent: 'flex-end',
    },
    memberMetaGroup: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    memberMetaSeparator: {
      fontSize: 12,
      color: '#6B7280',
      paddingHorizontal: 2,
    },
    memberPrice: {
      fontSize: 15,
      fontWeight: '700',
      color: Colors.black,
    },
    memberPriceRow: {
      alignItems: 'center',
      gap: 6,
    },
    coverageRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: outsideMargin * 1.1,
    },
    coverageIconWrap: {
      width: 40,
      height: 40,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: outsideMargin,
    },
    coverageTextBlock: {
      flex: 1,
      paddingTop: 2,
    },
    coverageTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: Colors.black,
    },
    coverageDesc: {
      fontSize: 12,
      color: '#6B7280',
      marginTop: 4,
      lineHeight: 17,
    },
  });
