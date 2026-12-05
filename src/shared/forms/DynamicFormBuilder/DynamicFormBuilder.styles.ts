import { StyleSheet } from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import GlobalStyles, {
  headerSize,
  insideMargin,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    formContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    mainContainer: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    inputContainer: {
      width: wp(90),
    },
    lable: {
      color: theme.darker,
      fontSize: textSize,
    },
    button: {
      marginTop: outsideMargin + hp(3),
      width: '90%',
      backgroundColor: theme.primary,
      padding: wp(0.8) + hp(0.5),
      borderRadius: hp(180),
      minWidth: wp(40),
    },
    buttonText: {
      color: theme.white,
      fontSize: textSize,
    },
    disabledNoteInput: {
      ...GlobalStyles.globalInput,
      ...GlobalStyles.globalDisabledlInput,
      padding: mainpadding,
      height: hp(15),
      textAlignVertical: 'top',
    },
    noteInput: {
      height: hp(15),
      textAlignVertical: 'top',
    },
    noteInputContainer: {
      ...GlobalStyles.globalInput,
      padding: mainpadding,
      height: hp(15),
    },
    buttonContainer: {
      height: hp(10),
      justifyContent: 'space-evenly',
      alignItems: 'center',
      width: wp(100),
      flex: 0.3,
      marginVertical: insideMargin,
      marginTop: outsideMargin,
    },
    primaryButton: {
      flex: 0.4,
      width: wp(100),
    },

    alertView: {
      marginBottom: insideMargin,
    },

    alertTextForText: {
      color: 'red',
      marginHorizontal: outsideMargin,
    },
    inputContainerForText: { ...GlobalStyles.globalInput },
    prefixInputRow: {
      flexDirection: 'row',
      overflow: 'hidden',
      ...GlobalStyles.globalInput,
    },
    prefixInputRowDisabled: {
      flexDirection: 'row',
      overflow: 'hidden',
      ...GlobalStyles.globalInput,
      ...GlobalStyles.globalDisabledlInput,
    },
    prefixBlock: {
      justifyContent: 'center',
      paddingHorizontal: mainpadding,
      minHeight: hp(5),
      borderRightWidth: 1,
      borderRightColor: theme?.inputBorderColor ?? 'rgba(0,0,0,0.12)',
    },
    prefixBlockText: {
      fontSize: textSize,
      color: theme?.darkTernaryKh ?? '#333',
      paddingVertical: 0,
    },
    prefixBlockTextDisabled: {
      fontSize: textSize,
      color: theme?.darkTernaryKh ?? '#333',
      paddingVertical: 0,
      opacity: 0.7,
    },
    inputWithPrefix: {
      flex: 1,
      borderWidth: 0,
      minWidth: 0,
    },
    inputIconForText: { ...GlobalStyles.globalInputIcon, width: '13.5%' },
    disabledInputIconForText: {
      // Keep the same box/centering as the enabled icon so the row layout
      // doesn't shift when a field becomes disabled.
      ...GlobalStyles.globalInputIcon,
      ...GlobalStyles.globalDisabledInputIcon,
      width: '13.5%',
    },
    inputForText: {
      ...GlobalStyles.globalTextInput,
      color: theme.darker,
      paddingVertical: 0,
      height: '100%',
      textAlignVertical: 'center',
      includeFontPadding: false,
    },
    disabledInputForText: {
      ...GlobalStyles.globalTextInput,
      ...GlobalStyles.globalDisabledTextInput,
      // Read as "disabled" but stay legible: the inherited primary blue on the
      // grey disabled background was washed out, and the vertical padding
      // clipped the glyphs inside the fixed-height input.
      color: theme?.darker ?? '#222',
      paddingVertical: 0,
      height: '100%',
      textAlignVertical: 'center',
      includeFontPadding: false,
    },
    disabledContainerInputForText: {
      ...GlobalStyles.globalInput,
      ...GlobalStyles.globalDisabledlInput,
    },
    allInputContainer: {
      flex: 0.7,
      alignItems: 'center',
      justifyContent: 'center',
    },

    loadingOverlay: {
      // ...StyleSheet.absoluteFill,
      backgroundColor: 'rgba(255,255,255,0.6)',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 10,
      height: hp(6),
    },
    LinkButton: {
      alignSelf: 'flex-start',
      alignItems: 'flex-start',
    },
    LinkButtonText: {
      color: theme.black,
      fontSize: textSize,
      textDecorationLine: 'underline',
    },
    labelField: {
      color: theme.primary,
      fontSize: headerSize * 1.4,
      marginVertical: outsideMargin * 2,
    },

    lableImage: {
      width: wp(60),
      height: hp(15),
      borderRadius: wp(2),
      resizeMode: 'contain',
    },

    OCRIconButton: {
      backgroundColor: theme.secondary,
      width: '20%',
    },
    OCRInput: {
      paddingHorizontal: 0,
    },

    borderLeft: {
      borderTopLeftRadius: wp(0.5) + hp(0.5),
      borderBottomLeftRadius: wp(0.5) + hp(0.5),
    },

    borderRight: {
      borderTopRightRadius: wp(0.5) + hp(0.5),
      borderBottomRightRadius: wp(0.5) + hp(0.5),
    },
  });
