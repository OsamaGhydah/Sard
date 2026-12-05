import { StyleSheet } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import {
  headerSize,
  insideMargin,
  outsideMargin,
  smallTextSize,
  textSize,
} from '@/shared/theme/globalStyles';

const radius = widthPercentage(3);
const controlHeight = heightPercentage(6);

export const createStyles = (theme: any) =>
  StyleSheet.create({
    formContainer: {
      flex: 1,
      width: '100%',
      paddingTop: outsideMargin * 2,
    },

    titleSection: {
      marginBottom: outsideMargin * 1.5,
    },
    title: {
      fontSize: headerSize * 1.5,
      fontWeight: 'bold',
      color: theme.primary,
    },
    subtitle: {
      marginTop: insideMargin,
      fontSize: smallTextSize,
      color: theme.textMuted,
    },
    textRTL: {
      textAlign: 'right',
    },

    // Overrides FormBuilder's defaults (vertically centred, fixed-width button).
    formBuilderContainer: {
      flex: 0,
      justifyContent: 'flex-start',
      alignItems: 'stretch',
    },
    formBuilderMain: {
      alignItems: 'stretch',
    },
    formBuilderInputs: {
      flex: 0,
      alignItems: 'stretch',
    },
    inputContainer: {
      width: '100%',
      height: controlHeight,
      borderRadius: radius,
      borderWidth: 1,
      borderColor: '#D5DCE3',
      marginTop: insideMargin,
      marginBottom: outsideMargin,
    },
    fieldLabel: {
      fontSize: smallTextSize,
      color: theme.primary,
    },

    checkboxWrapper: {
      flexShrink: 1,
    },
    optionsRow: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginVertical: insideMargin,
    },
    linkText: {
      fontSize: smallTextSize,
      color: theme.secondary,
    },
    mutedText: {
      fontSize: smallTextSize,
      color: theme.textMuted,
    },

    loginButton: {
      width: '100%',
      marginTop: insideMargin,
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'center',
      height: controlHeight,
      borderRadius: radius,
      backgroundColor: theme.primary,
      elevation: 0,
      shadowOpacity: 0,
    },

    dividerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: outsideMargin * 1.5,
    },
    dividerLine: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.textMuted,
      opacity: 0.4,
    },
    dividerText: {
      marginHorizontal: insideMargin * 1.5,
      fontSize: smallTextSize,
      color: theme.textMuted,
    },

    biometricButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: insideMargin,
      width: '100%',
      height: controlHeight,
      borderRadius: radius,
      borderWidth: 1,
      borderColor: '#D5DCE3',
      backgroundColor: theme.white,
    },
    biometricText: {
      fontSize: textSize,
      color: theme.primary,
    },

    registerButton: {
      alignSelf: 'center',
      marginTop: outsideMargin * 1.5,
      backgroundColor: theme.transparent,
      elevation: 0,
      shadowOpacity: 0,
    },
    guestButton: {
      alignSelf: 'center',
      marginTop: outsideMargin,
      paddingVertical: outsideMargin / 2,
    },
    guestText: {
      fontSize: smallTextSize,
      color: theme.primary,
      textDecorationLine: 'underline',
    },
  });
