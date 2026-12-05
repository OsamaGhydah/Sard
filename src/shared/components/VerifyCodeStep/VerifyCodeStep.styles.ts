import { StyleSheet } from 'react-native';
import {
  heightPercentage,
  widthPercentage,
} from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import { mainpadding } from '@/shared/theme/globalStyles';

export default StyleSheet.create({
  mainContainer: {
    flex: 1,
    marginTop: heightPercentage(10),
  },
  formContainer: {
    flex: 0.7,
    width: widthPercentage(100),
    alignSelf: 'center',
  },
  actionsContainer: {
    height: heightPercentage(10),
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: widthPercentage(100),
  },
  btn: {
    width: widthPercentage(40),
    height: heightPercentage(5),
    borderRadius: heightPercentage(0.5) + widthPercentage(0.5),
    marginBottom: heightPercentage(5),
    backgroundColor: Colors.primary,
  },
  btnTextStyle: {
    fontSize: widthPercentage(1.5) + heightPercentage(1.5),
    color: Colors.primary,
    marginVertical: heightPercentage(1),
  },
  alertText: {
    fontSize: widthPercentage(1.5) + heightPercentage(1.5),
    marginBottom: heightPercentage(2),
    color: 'red',
  },
  inputContainer: {
    backgroundColor: Colors.white,
    width: widthPercentage(85),
    height: heightPercentage(7),
    borderRadius: widthPercentage(1) + heightPercentage(1),
    marginVertical: heightPercentage(1),
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: Colors.lightTernary,
  },
  inputIcon: {
    marginRight: widthPercentage(1.5),
  },
  input: {
    width: '90%',
    fontSize: widthPercentage(1.5) + heightPercentage(1.5),
    padding: heightPercentage(1),
  },
  btnSecondry: {
    backgroundColor: Colors.white,
    borderColor: Colors.primary,
    borderWidth: widthPercentage(0.4),
  },
  timerContainer: {
    justifyContent: 'center',
    width: widthPercentage(80),
    marginVertical: heightPercentage(1),
  },
  ResendText: {
    textDecorationLine: 'underline',
    color: Colors.primary,
  },
  bottomContainer: {
    marginBottom: heightPercentage(3),
    alignItems: 'center',
    justifyContent: 'center',
    padding: mainpadding * 1.2,
  },
});
