import {StyleSheet} from 'react-native';
import {heightPercentage, widthPercentage} from '@/shared/utils/dimensions';
export default StyleSheet.create({
  container: {
    width: widthPercentage(100),
    height: heightPercentage(15),
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 101,
  },
});
