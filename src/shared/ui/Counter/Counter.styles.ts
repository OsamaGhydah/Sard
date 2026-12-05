import { StyleSheet } from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';

export default StyleSheet.create({
  input: {
    alignItems: 'center',
    height: hp(4.6),
    borderWidth: 1.3,
    borderColor: Colors.lightTernary,
    width: '50%',
    fontSize: wp(1.7) + hp(1.7),
    textAlign: 'center',
    justifyContent: 'center',
  },
  buttonRight: {
    borderWidth: 1.3,
    borderColor: Colors.lightTernary,
    backgroundColor: Colors.white,
    width: '20%',
    height: hp(4.6),
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    justifyContent: 'center',
  },
  buttonLeft: {
    borderWidth: 1.3,
    borderColor: Colors.lightTernary,
    backgroundColor: Colors.white,
    width: '20%',
    height: hp(4.6),
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    justifyContent: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
  text: {
    alignSelf: 'center',
  },
  textInput: {
    fontSize: wp(1.7) + hp(1.7),
    textAlign: 'center',
    color: Colors.ternary,
  },
});
