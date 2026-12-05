import {StyleSheet} from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import {headerSize, outsideMargin} from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
  // Common Styles
  searchSection: {
    alignItems: 'center',
    width: '100%',
    backgroundColor: theme?.white,
    alignSelf: 'center',
    overflow:'hidden'
  },
  searchIcon: {
    marginHorizontal: wp(2),
    height: '100%',
  },
  searchInputText: {
    color: theme?.black,
    fontSize: headerSize,
    marginLeft: outsideMargin,
    opacity: 0.5,
  },

  // Clickable Mode Styles
  clickableContainer: {
    flex: 1,
    height: hp(10),
    borderRadius: hp(0.3) + wp(0.3),
    overflow: 'hidden',
    borderWidth: wp(0.4),
    borderColor: theme?.lightTernary,
    zIndex: 1,
  },
  clickableInputText: {
    flex: 1,
    justifyContent: 'center',
  },

  // Input Mode Styles
  inputContainer: {
    height: hp(5),
    borderRadius: wp(1),
    borderWidth: wp(0.2),
    borderColor: theme?.lightPrimary,
    paddingHorizontal: wp(2),
  },
  inputIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: wp(2),
  },
  inputField: {
    flex: 1,
    fontSize: wp(4),
    color: theme?.darkTernary,
    borderWidth:0,
  },


  searchInputStyles:{
    flex: 0.15,
    // borderLeftWidth: wi(0.4),
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: theme?.lightTernary,
  }
});
