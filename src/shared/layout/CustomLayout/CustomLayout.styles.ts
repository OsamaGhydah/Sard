import { StyleSheet } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

export default StyleSheet.create({
  // Colour comes from the `background` prop (see BrandBackground).
  root: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    zIndex: 100,
  },
  banner: {
    width: widthPercentage(100),
    height: heightPercentage(8),
    borderRadius: widthPercentage(0.4),
    backgroundColor: Colors.darkYallow,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
