import { Platform, StyleSheet } from 'react-native';
import {
  heightPercentage as hp,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';

export default StyleSheet.create({
  card: {
    shadowColor: 'black',
    shadowOpacity: 0.26,
    shadowOffset: { width: 0, height: hp(2) },
    shadowRadius: hp(1) + wp(1),
    elevation: 5,
    borderRadius: hp(1) + wp(1),
    backgroundColor: Colors.white,
    overflow: Platform.OS === 'ios' ? 'visible' : 'hidden',
  },
});
