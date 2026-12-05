import { StyleSheet } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import Fonts from '@/shared/theme/typography';

export const outsideMargin = heightPercentage(1.5);
export const insideMargin = heightPercentage(0.8);
export const mainpadding = widthPercentage(5);
export const insidpadding = heightPercentage(1.5);
export const textSize = heightPercentage(1.2) + widthPercentage(1.2);
export const headerSize = heightPercentage(1.3) + widthPercentage(1.3);
export const maintextColor = Colors.black;
export const smallTextSize = heightPercentage(0.9) + widthPercentage(0.9);
export const headerHeight = heightPercentage(8);
export const iconSize = widthPercentage(1.5) + heightPercentage(1.5);
export const borderWidth = widthPercentage(0.6);
export const borderRadius = widthPercentage(1.5) + heightPercentage(1.5);

// colors
// export const globalPlaceholderColor = '#ABABAB';
// export const globalIconColor = Colors.black;

export const globalPlaceholderColor = Colors.textMuted;
export const globalIconColor = Colors.orange;

export const edgeRadious = 10;

export const primaryGradient = [
  'rgba(27, 142, 194, 1)', // #1B8EC2
  'rgba(42, 155, 205, 1)', // وسيط أقرب للغامق
  'rgba(52, 167, 213, 1)', // وسيط أقرب للفاتح
  'rgba(30, 160, 218, 1)', // #1EA0DA
];

export default StyleSheet.create({
  flexColumnCenter: {
    display: 'flex',
    width: '100%',
  },
  flexRowCenter: {
    display: 'flex',
    // justifyContent:"center",
    // alignItems:"center",
    flexDirection: 'row',
  },
  flexRowReverceCenter: {
    display: 'flex',
  },
  h1: {
    color: Colors.black,
    fontSize: heightPercentage(1.5) + widthPercentage(3),
    textAlign: 'center',
    alignSelf: 'center',
  },
  boldH1: {
    color: Colors.black,
    fontSize: heightPercentage(2) + widthPercentage(4),
    fontWeight: 'bold',
    textAlign: 'center',
    alignSelf: 'center',
  },

  h2: {
    color: Colors.black,
    fontSize: heightPercentage(1.5) + widthPercentage(3),
    textAlign: 'center',
    alignSelf: 'center',
  },
  boldH2: {
    color: Colors.black,
    fontSize: heightPercentage(1.5) + widthPercentage(3),
    fontWeight: 'bold',
    textAlign: 'center',
    alignSelf: 'center',
  },

  h3: {
    color: Colors.black,
    fontSize: heightPercentage(1.25) + widthPercentage(2.5),
    textAlign: 'center',
    alignSelf: 'center',
  },
  h5: {
    color: Colors.black,
    fontSize: heightPercentage(1) + widthPercentage(2),
    textAlign: 'center',
    alignSelf: 'center',
  },
  boldH5: {
    color: Colors.black,
    fontSize: heightPercentage(1) + widthPercentage(2),
    textAlign: 'center',
    alignSelf: 'center',
  },
  boldH3: {
    color: Colors.black,
    fontSize: heightPercentage(1.25) + widthPercentage(2.5),
    fontWeight: 'bold',
    textAlign: 'center',
    alignSelf: 'center',
  },
  globalInputContainer: {
    minHeight: heightPercentage(10),
    marginVertical: insideMargin,
    width: widthPercentage(85),
  },
  globalInput: {
    backgroundColor: Colors.white,
    width: '100%',
    height: heightPercentage(6),
    borderRadius: widthPercentage(1) + heightPercentage(1),
    marginVertical: insideMargin * 1.5,
    alignItems: 'center',
    alignSelf: 'center',
    borderWidth: widthPercentage(0.18) + heightPercentage(0.18),
    borderColor: Colors.gray,
    color: Colors.black,
    paddingHorizontal: insideMargin,
  },

  globalLabel: {
    color: Colors.darker,
    fontSize: textSize,
  },

  globalCard: {
    backgroundColor: Colors.white,
    width: '100%',
    borderRadius: widthPercentage(0.5) + heightPercentage(0.5),
    marginVertical: insideMargin,
    alignItems: 'center',
    alignSelf: 'center',
    borderWidth: widthPercentage(0.1) + heightPercentage(0.1),
    borderColor: Colors.primary,
    color: Colors.black,
  },

  // # Need To Check .
  globalSelect: {
    width: '100%',
    backgroundColor: Colors.white,
    alignSelf: 'center',
    maxHeight: heightPercentage(30),
    minHeight: heightPercentage(4),
    elevation: 5,
    shadowColor: Colors.ternary,
    shadowOpacity: 0.26,
    shadowOffset: { width: 0, height: heightPercentage(2) },
    borderRadius: widthPercentage(0.5) + heightPercentage(0.5),
    borderBottomRightRadius: widthPercentage(2),
    borderBottomLeftRadius: widthPercentage(2),
    borderWidth: widthPercentage(0.1) + heightPercentage(0.1),
    borderColor: Colors.primary,
    color: Colors.black,
    paddingHorizontal: insideMargin,
  },

  globalTextInput: {
    width: '85%',
    fontSize: textSize,
    padding: heightPercentage(1),
    borderRadius: widthPercentage(0.5) + heightPercentage(0.5),
    color: Colors.primary,
    paddingLeft: outsideMargin,
    fontFamily: Fonts.primary,
  },
  globalTextInputAr: {
    width: '85%',
    fontSize: textSize,
    padding: heightPercentage(1),
    borderRadius: widthPercentage(0.5) + heightPercentage(0.5),
    color: Colors.black,
    paddingLeft: outsideMargin,
    fontFamily: Fonts.Arabic,
  },
  globalInputIcon: {
    height: '100%',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    width: '8%',
  },
  globalDisabledlInput: {
    backgroundColor: Colors.lightTernary,
  },
  globalDisabledTextInput: {
    borderColor: Colors.primary,
  },
  globalDisabledTextInputAr: {
    width: '90%',
    fontSize: textSize,
    padding: heightPercentage(1),
    borderRadius: widthPercentage(0.5) + heightPercentage(0.5),
    color: Colors.black,
    paddingLeft: mainpadding,
    fontFamily: Fonts.Arabic,
  },
  globalDisabledInputIcon: {
    // marginRight: insideMargin,
    // backgroundColor: 'red',
    alignItems: 'center',
  },
  globalButton1: {
    width: widthPercentage(40),
    height: heightPercentage(5),
    borderRadius: widthPercentage(0.5) + heightPercentage(0.5),
    backgroundColor: Colors.primary,
    elevation: 5,
    shadowColor: Colors.black,
    shadowOpacity: 0.26,
    shadowOffset: { width: 0, height: heightPercentage(2) },
    shadowRadius: heightPercentage(1) + widthPercentage(1),
  },
  globalButton2: {
    width: widthPercentage(85),
    height: heightPercentage(5),
    borderRadius: widthPercentage(0.5) + heightPercentage(0.5),
    backgroundColor: Colors.primary,
    elevation: 5,
    shadowColor: Colors.black,
    shadowOpacity: 0.26,
    shadowOffset: { width: 0, height: heightPercentage(2) },
    shadowRadius: heightPercentage(1) + widthPercentage(1),
  },
  globalButton3: {
    width: widthPercentage(40),
    height: heightPercentage(5),
    borderRadius: widthPercentage(0.5) + heightPercentage(0.5),
    backgroundColor: Colors.primary,
    elevation: 5,
    shadowColor: Colors.black,
    shadowOpacity: 0.26,
    shadowOffset: { width: 0, height: heightPercentage(2) },
    shadowRadius: heightPercentage(1) + widthPercentage(1),
  },

  globalBackground: {
    ...StyleSheet.absoluteFill, // This makes the view cover the entire parent view
    backgroundColor: Colors.white,
    opacity: 0.3,
    zIndex: -100,
  },

  shadowButton: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    elevation: 3,
  },
});
