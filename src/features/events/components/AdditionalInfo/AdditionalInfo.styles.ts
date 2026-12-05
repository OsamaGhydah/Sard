import {StyleSheet} from 'react-native';
import {heightPercentage, widthPercentage} from '@/shared/utils/dimensions';
import {Colors} from '@/shared/theme/colors';
import {
  headerSize,
  insideMargin,
  mainpadding,
  outsideMargin,
} from '@/shared/theme/globalStyles';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    // Make sure it spans the full screen width
    width: widthPercentage(100),
    // backgroundColor: '#F7F7F7', // optional
  },
  contentContainer: {
    // Center the content horizontally, add padding from dimension helpers
    alignItems: 'center',
    paddingVertical: outsideMargin,
    paddingHorizontal: mainpadding,
  },

  /* A single container style for both banner & HTML sections */
  sectionContainer: {
    backgroundColor: Colors.white,
    borderRadius: widthPercentage(2), // small radius in percentage
    padding: mainpadding,
    // Fill up to 100% of container width, but limit for large tablets
    width: widthPercentage(85),
    maxWidth: widthPercentage(90), // or keep a fixed max if you want
    alignSelf: 'center',
    justifyContent: 'center',
    // Subtle shadow (optional)
    shadowColor: Colors.black,
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  // Title used for "Topic1", "Topic2", etc.
  sectionTitle: {
    fontSize: headerSize, // e.g. 4.5% of screen width
    fontWeight: '600',
    padding: outsideMargin * 1.2,
    alignSelf: 'center',
  },

  // Banner images (horizontal scroll)
  // If you want them smaller/larger, tweak these percentages.
  bannerImage: {
    width: widthPercentage(45),
    height: heightPercentage(15),
    borderRadius: widthPercentage(2),
    marginHorizontal: widthPercentage(2),
    resizeMode: 'contain', // or 'contain' if you don’t want cropping
    // If you see weird cropping, try 'contain' or 'center'
  },

  // If you have a separate style for the WebView container
  detailSection: {
    marginBottom: heightPercentage(3),
  },

  button: {
    alignItems: 'center',
    width: '50%',
    alignSelf: 'center',
    height: heightPercentage(5),
  },
  buttonText: {
    color: Colors?.primary,
    textDecorationLine: 'underline',
    marginHorizontal: insideMargin,
  },
  textContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    color: Colors.black,
    fontSize: headerSize,
  },
  imageContainer: {alignItems: 'center'},
});
