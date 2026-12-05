import { Colors } from '@/shared/theme/colors';
import { heightPercentage } from '@/shared/utils/dimensions';
import GlobalStyles, { borderRadius, borderWidth, insideMargin, mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';
import { I18nManager, StyleSheet } from 'react-native';

const isRTL = I18nManager.isRTL;

export const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputRow: {
    ...GlobalStyles.globalInput,
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    overflow: 'hidden',
    paddingHorizontal: 0,
  },
  leftPicker: {
    backgroundColor: Colors.ternary,
    height: heightPercentage(6),
    marginVertical: insideMargin,
    alignItems: 'center',
    alignSelf: 'center',
    borderWidth: borderWidth,
    borderColor: Colors.darkTernary,
    color: Colors.black,
    flexDirection: isRTL ? 'row-reverse' : 'row',
    padding: insideMargin,
    borderRightWidth: isRTL ? 0 : 1,
    borderLeftWidth: isRTL ? 1 : 0,
    gap: 8,
  },
  flagText: {
    fontSize: textSize,
    lineHeight: 22,
  },
  dialCodeText: {
    fontSize: textSize * 0.8,
    fontWeight: '600',
  },
  chevronText: {
    fontSize: textSize * 0.9,
    color: '#6B7280',
    marginTop: insideMargin * 0.1,
  },
  phoneInput: {
    flex: 1,
    padding: insideMargin,
    fontSize: textSize,
    textAlign: isRTL ? 'right' : 'left',
  },
  disabled: {
    opacity: 0.55,
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: borderRadius,
    borderTopRightRadius: borderRadius,
    maxHeight: '88%',
    paddingBottom: outsideMargin,
  },
  modalHeaderRow: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: outsideMargin,
    paddingTop: outsideMargin,
    paddingBottom: outsideMargin * 0.8,
    borderBottomWidth: borderWidth,
    borderColor: Colors.ternary,
  },
  modalTitle: {
    fontSize: textSize,
    fontWeight: '700',
  },
  closeText: {
    fontSize: textSize,
    color: Colors.primary,
    fontWeight: '600',
  },
  searchInput: {
    marginHorizontal: textSize,
    marginTop: insideMargin,
    marginBottom: insideMargin,
    borderWidth: borderWidth,
    borderColor: '#E5E7EB',
    backgroundColor: Colors.ternary,
    borderRadius: borderRadius,
    paddingHorizontal: insideMargin,
    paddingVertical: insideMargin,
    fontSize: textSize,
    textAlign: isRTL ? 'right' : 'left',
  },
  listContent: {
    paddingBottom: outsideMargin,
  },
  countryRow: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    paddingHorizontal: mainpadding,
    paddingVertical: outsideMargin,
    borderBottomWidth: borderWidth,
    borderColor: Colors.ternary,
    gap: 10,
  },
  countryName: {
    flex: 1,
    fontSize: textSize,
  },
  countryDial: {
    fontSize: textSize,
    color: '#6B7280',
    fontWeight: '600',
  },
  emptyText: {
    paddingVertical: mainpadding,
    textAlign: 'center',
    color: '#6B7280',
    fontSize: textSize,
  },
});
