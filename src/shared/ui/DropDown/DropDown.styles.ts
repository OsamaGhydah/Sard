import { StyleSheet } from 'react-native';
import GlobalStyles, {
  mainpadding,
  textSize,
} from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    container: {},
    dropDownSelectorStyle: {
      paddingRight: mainpadding,
      paddingLeft: mainpadding,
      ...GlobalStyles.globalInput,
    },
    dropDownMenuStyle: {
      ...GlobalStyles.globalSelect,
    },
    searchInput: {
      fontSize: textSize * 0.7,
      alignItems: 'center',
      color: theme.black,
    },
    searchInputSubContainerStyle: {
      width: '90%',
      borderWidth: 0,
      height: '100%',
    },
    listItem: {
      width: '85%',
      height: heightPercentage(5) + widthPercentage(2),
      borderBottomWidth: widthPercentage(0.04) + heightPercentage(0.04),
      borderBottomColor: theme.black,
      alignSelf: 'center',
      justifyContent: 'center',
    },
    searchInputContainerStyle: {
      // paddingLeft: mainpadding,
      // paddingRight: mainpadding,
      ...GlobalStyles.globalInput,
    },
    disabledDropDownSelectorStyle: {
      backgroundColor: theme.ternary,
    },
    background: {
      opacity: 0.5,
    },

    xButtonStyle: {
      ...GlobalStyles.globalInputIcon,
    },
    pressableStyle: {
      justifyContent: 'center',
      height: '100%',
      width: '92%',
    },
    paddingLeft: {
      paddingLeft: mainpadding,
    },
    paddingRight: {
      paddingRight: mainpadding,
    },
  });
