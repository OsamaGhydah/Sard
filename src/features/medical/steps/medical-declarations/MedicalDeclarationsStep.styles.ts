import { Platform, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { mainpadding, outsideMargin } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

const BADGE = 28;
const BADGE_GAP = outsideMargin;
const CARD_RADIUS = 14;
const CARD_PADDING = 20;

const questionCardPlatformStyle = Platform.select<ViewStyle>({
  ios: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
  },
  android: { elevation: 3 },
  default: {},
});

export type MedicalDeclarationsStyles = {
  root: ViewStyle;
  questionCard: ViewStyle;
  questionRow: ViewStyle;
  questionRowRTL: ViewStyle;
  questionNumber: ViewStyle;
  questionNumberRTL: ViewStyle;
  questionNumberText: TextStyle;
  questionText: TextStyle;
  questionTextRTL: TextStyle;
  requiredAsterisk: TextStyle;
  yesNoRow: ViewStyle;
  yesNoRowRTL: ViewStyle;
  yesNoButton: ViewStyle;
  yesNoButtonSelected: ViewStyle;
  yesNoButtonText: TextStyle;
  yesNoButtonTextSelected: TextStyle;
  textBlock: ViewStyle;
  textAnswerInput: TextStyle;
  textAnswerInputRTL: TextStyle;
  validationError: TextStyle;
  validationErrorRTL: TextStyle;
  contextHint: TextStyle;
  contextHintRTL: TextStyle;
  footer: ViewStyle;
  continueButton: ViewStyle;
  continueButtonDisabled: ViewStyle;
  backButton: ViewStyle;
  backButtonText: TextStyle;
};

export const createStyles = (theme?: any): MedicalDeclarationsStyles =>
  StyleSheet.create<MedicalDeclarationsStyles>({
    root: { flex: 1 },

    questionCard: {
      backgroundColor: Colors.white,
      borderRadius: CARD_RADIUS,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: '#E8EAED',
      padding: CARD_PADDING,
      marginBottom: outsideMargin * 1.6,
      ...questionCardPlatformStyle,
    },

    questionRow: { flexDirection: 'row', alignItems: 'center' },
    questionRowRTL: { flexDirection: 'row-reverse' },
    questionNumber: {
      width: BADGE,
      height: BADGE,
      borderRadius: BADGE / 2,
      backgroundColor: Colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginEnd: BADGE_GAP,
    },
    questionNumberRTL: {
      marginEnd: 0,
      marginStart: BADGE_GAP,
    },
    questionNumberText: { color: Colors.white, fontSize: 14, fontWeight: '600' },
    questionText: {
      flex: 1,
      fontSize: 14,
      color: '#1F2937',
      lineHeight: 21,
      fontWeight: '400',
    },
    questionTextRTL: {
      textAlign: 'right',
      writingDirection: 'rtl',
    },
    requiredAsterisk: { color: '#EF4444', fontSize: 14 },

    yesNoRow: {
      flexDirection: 'row',
      gap: 12,
      marginTop: CARD_PADDING * 0.65,
      alignSelf: 'center',
      width: '84%',
    },
    yesNoRowRTL: {
      flexDirection: 'row-reverse',
    },
    yesNoButton: {
      flex: 1,
      minHeight: heightPercentage(6),
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: '#E5E7EB',
      backgroundColor: '#F3F4F6',
      alignItems: 'center',
      justifyContent: 'center',
    },
    yesNoButtonSelected: {
      backgroundColor: Colors.primary,
      borderColor: Colors.primary,
    },
    yesNoButtonText: {
      fontSize: 14,
      color: '#4B5563',
      fontWeight: '500',
    },
    yesNoButtonTextSelected: { color: Colors.white },

    textBlock: {
      marginTop: CARD_PADDING * 0.65,
      marginStart: BADGE + BADGE_GAP,
    },
    textAnswerInput: {
      minHeight: heightPercentage(12),
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderRadius: 10,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: '#E5E7EB',
      backgroundColor: '#F9FAFB',
      fontSize: 14,
      color: '#1F2937',
      textAlignVertical: 'top',
    },
    textAnswerInputRTL: {
      textAlign: 'right',
      writingDirection: 'rtl',
    },

    validationError: {
      marginTop: CARD_PADDING * 0.4,
      fontSize: 12,
      color: '#EF4444',
      lineHeight: 18,
    },
    validationErrorRTL: {
      textAlign: 'right',
      writingDirection: 'rtl',
    },

    contextHint: {
      fontSize: 14,
      color: '#6B7280',
      lineHeight: 21,
      marginBottom: outsideMargin * 1.2,
    },
    contextHintRTL: {
      textAlign: 'right',
      writingDirection: 'rtl',
    },

    footer: { marginTop: outsideMargin, gap: heightPercentage(2) },
    continueButton: {
      width: '100%',
      paddingHorizontal: mainpadding,
      backgroundColor: Colors.primary,
      elevation: 0,
      shadowOpacity: 0,
    },
    continueButtonDisabled: { opacity: 0.45 },
    backButton: {
      backgroundColor: Colors.white,
      width: '100%',
      paddingHorizontal: mainpadding,
      borderWidth: widthPercentage(0.5),
      borderColor: '#E5E7EB',
      elevation: 0,
      shadowOpacity: 0,
    },
    backButtonText: { color: Colors.black },
  });
