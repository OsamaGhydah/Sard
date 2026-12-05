import {StyleSheet} from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import {Colors} from '@/shared/theme/colors';
import {textSize} from '@/shared/theme/globalStyles';
export default StyleSheet.create({
  button: {
    width: wp(37),
    height: hp(5),
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: wp(2),
    borderColor: Colors.primary,
    borderWidth: wp(0.5),
  },
  buttonText: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: textSize,
  },
});
