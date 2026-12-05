import {StyleSheet} from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
  widthPercentage,
} from '@/shared/utils/dimensions';
import {
  insideMargin,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import {Colors} from '@/shared/theme/colors';

export default StyleSheet.create({
  textInputStyle: {
    backgroundColor: Colors.white,
    height: '100%',
    width: '100%',
    paddingHorizontal: outsideMargin,
    paddingVertical: 10, // ✅ Add this
    textAlignVertical: 'center', // ✅ Important for Android
    includeFontPadding: false, // ✅ Helps avoid cut-off on Android
  },
  alertTextStyle: {
    marginBottom: insideMargin,
    color: 'red',
  },

  inputContainer: {
    // ...GlobalStyles.globalInput
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  selectContainer: {
    width: '30%',
  },
  containerRight: {
    borderRadius: 0,
    borderTopRightRadius: wp(0.5) + hp(0.5),
    borderBottomRightRadius: wp(0.5) + hp(0.5),
    borderLeftWidth: 0,
  },

  containerLeft: {
    borderRadius: 0,
    borderTopLeftRadius: wp(0.5) + hp(0.5),
    borderBottomLeftRadius: wp(0.5) + hp(0.5),
    borderRightWidth: 0,
  },

  mainContainer: {
    // ...GlobalStyles.globalInputContainer
    width: widthPercentage(90),
  },
  lable: {
    color: Colors.black,
    fontSize: textSize,
    marginVertical: insideMargin,
  },

  searchIconForPopUp: {
    width: '15%',
    marginHorizontal: 10,
  },

  SearchInputContainerForPopUp: {
    alignItems: 'center',
    backgroundColor: Colors.white,
    width: '90%',
    alignSelf: 'center',
    height: hp(6),
    borderRadius: hp(0.5) + wp(0.5),
    overflow: 'hidden',
    borderWidth: wp(0.4),
    borderColor: Colors.primary,
    marginVertical: insideMargin,
    paddingHorizontal: outsideMargin, // Spacing inside the input box
  },

  searchInputForPopUp: {
    height: hp(7),
    width: '80%',
    color: Colors.black,
    fontSize: textSize * 0.8,
    marginHorizontal: insideMargin,
  },
  selectButtonStyle: {
    backgroundColor: Colors.softTernary,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: insideMargin,
    height: '100%',
    borderColor: Colors.lightTernary,
    borderWidth: wp(0.4),
  },
  disabledTextInputStyle: {
    backgroundColor: Colors.softTernary,
    borderWidth: 0,
  },
  disabledInputContainerStyle: {
    backgroundColor: Colors.softTernary,
  },

  disabledSelectForPhoneNumber: {
    backgroundColor: Colors.softTernary,
  },

  dropDown: {
    width: '100%',
    marginVertical: insideMargin,
    alignItems: 'center',
  },
  textInputContainerStyle: {
    alignSelf: 'flex-start',
    width: '70%',
  },

  alertView: {
    marginBottom: insideMargin,
  },

  imageContainer: {
    width: wp(8),
    height: hp(4),
  },

  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  itemContainer: {
    width: '100%',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    marginVertical: insideMargin,
    borderBottomWidth: hp(0.04),
  },
  itemSection: {
    width: '33%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertCustomTextStyle: {
    marginHorizontal: insideMargin * 0.3,
    fontSize: textSize * 0.9,
    lineHeight: 23,
    top: -3,
  },
  keyStyle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: insideMargin,
  },
});
