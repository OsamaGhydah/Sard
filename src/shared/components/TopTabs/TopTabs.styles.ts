import { StyleSheet } from 'react-native';
import {
  heightPercentage as hp,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';

export const textSize = hp(1) + wp(2);

export default StyleSheet.create({
  mainContainer: {
    width: wp(50),
    height: hp(8),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'red',
  },
  textStyle: {
    textAlign: 'center',
    fontSize: textSize * 0.8,
  },
});
