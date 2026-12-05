import { StyleSheet } from 'react-native';
import {
  heightPercentage,
  widthPercentage,
} from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import {
  headerSize,
  insideMargin,
  mainpadding,
  maintextColor,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';

export default StyleSheet.create({
  actionsContainer: {
    height: heightPercentage(10),
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: widthPercentage(100),
  },
  btn: {
    width: widthPercentage(75),
    height: heightPercentage(5),
    borderRadius: heightPercentage(180),
    marginBottom: outsideMargin,
    backgroundColor: Colors.primary,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  imageContainer: {
    width: widthPercentage(8),
    height: heightPercentage(4),
  },

  formContainer: {
    // marginVertical: outsideMargin * 4,
    height: '75%',
    width: '100%',
    // minHeight: heightPercentage(90),
  },

  mainContainer: {
    backgroundColor: Colors.primary,
    // flex: 0.8,
    alignItems: 'center',
  },

  subMainContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.white,
    alignItems: 'center',
    borderRadius: heightPercentage(2) + widthPercentage(2),
    borderBottomRightRadius: 0,
    borderBottomLeftRadius: 0,
  },

  selectContainer: {
    flex: 0.25,
    alignSelf: 'center',
  },
  inputContainer: {
    flex: 0.75,
  },
  input: {
    backgroundColor: Colors.white,
    height: heightPercentage(7),
    borderTopRightRadius: heightPercentage(1) + widthPercentage(1),
    borderBottomRightRadius: heightPercentage(1) + widthPercentage(1),
  },
  select: {
    height: heightPercentage(7),
    backgroundColor: Colors.white,
    overflow: 'hidden',
    borderRadius: 0,
    borderTopLeftRadius: heightPercentage(1) + widthPercentage(1),
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 0,
  },
  boxStyles: {
    width: '100%',
    height: heightPercentage(14),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: mainpadding,
    paddingLeft: mainpadding,
    alignSelf: 'center',
    backgroundColor: Colors.white,
    elevation: 0,
    shadowColor: Colors.white,
    shadowOpacity: 0,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 0,
    borderWidth: heightPercentage(0.4),
    borderColor: Colors.lightTernary,
  },

  dropdownStyles: {
    backgroundColor: Colors.white,
    borderWidth: heightPercentage(0.4),
    borderColor: Colors.lightTernary,
    height: heightPercentage(6),
  },
  backToLoginContainer: {
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: heightPercentage(5),
  },
  backToLoginButton: {
    borderWidth: 0,
    width: '100%',
    alignContent: 'flex-start',
    marginHorizontal: widthPercentage(1),
  },
  privacyPolicy: {
    justifyContent: 'center',
    alignSelf: 'center',
    alignItems: 'center',
    // flexDirection:'row'
    width: '100%',
    marginTop: heightPercentage(2),
  },
  privacyPolicyButton: {
    borderWidth: 0,
    width: '35%',
    alignContent: 'flex-start',
    marginHorizontal: widthPercentage(1),
  },
  mainContainerCheckBox: {
    alignItems: 'flex-start',
    width: widthPercentage(85),
    padding: insideMargin,
  },
  checkBoxText: {
    fontSize: textSize,
    color: maintextColor,
    alignSelf: 'center',
    flexShrink: 1,
  },
  checkboxButtonStyle: {
    width: 'auto',
    alignSelf: 'center',
    marginHorizontal: insideMargin,
  },
  checkboxTextButtonStyle: {
    color: Colors.primary,
    fontSize: textSize,
    textDecorationLine: 'underline',
  },
  iconStyle: {
    marginHorizontal: insideMargin,
  },
  headerContanier: {
    justifyContent: 'center',
    marginVertical: outsideMargin,
  },
  headerText: {
    fontSize: headerSize,
    color: Colors.black,
  },
  backToLoginBtn: {
    // Size to the label so it never wraps (Arabic "تسجيل دخول" is wider than a fixed %)
    flexShrink: 0,
    marginHorizontal: mainpadding * 0.25,
    justifyContent: 'center',
  },
  backToLoginText: {
    fontSize: textSize,
    color: Colors.orange,
    fontWeight:'bold'
  },
  headerSection: {
    alignSelf: 'center',
    // marginTop: heightPercentage(3),
    flex: 0.2,
    justifyContent: 'center',
    height: '100%',
    width: '100%',
    alignItems: 'center',
    // paddingTop: mainpadding * 3,
  },
  title: {
    fontSize: textSize * 3,
  },
  subtitle: {
    fontSize: textSize * 1.3,
  },

  iconContainer: {
    alignSelf: 'center',
    // flex: 0.2,
    justifyContent: 'center',
    height: '25%',
    width: '100%',
    alignItems: 'center',
    backgroundColor: Colors.primary,
  },

  iconInsidContainer: {
    width: widthPercentage(100),
    height: heightPercentage(30),
    alignItems: 'center',
    justifyContent: 'center',
  },
});
