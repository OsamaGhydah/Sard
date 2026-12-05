import {StyleSheet} from 'react-native';
import {Colors} from '@/shared/theme/colors';
import {heightPercentage, widthPercentage} from '@/shared/utils/dimensions';

export default StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: Colors.white,
    marginTop: 0,
  },
  backgroundDecor: {
    width: widthPercentage(100),
    height: heightPercentage(100),
    resizeMode: 'cover',
  },
  backgroundMiddelDecor: {
    width: widthPercentage(100),
    height: heightPercentage(100),
    resizeMode: 'cover',
  },
  backgroundLastDecor: {
    width: widthPercentage(100),
    height: heightPercentage(100),
    resizeMode: 'cover',
  },
  background: {
    opacity:1,
    backgroundColor:Colors.transparent
  },
  mainView:{
    zIndex: 100,
  minHeight: heightPercentage(110)
  },
  scrollContainer: {
    flexGrow: 1,
  },
});
