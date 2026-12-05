import { StyleSheet } from 'react-native';
import {
  heightPercentage,
  widthPercentage,
} from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import { insideMargin, outsideMargin } from '@/shared/theme/globalStyles';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  cardContainer: {
    flex: 1,
  },
  ImageBackground: {
    flex: 1,
    borderBottomWidth: wp(0.4),
    borderColor: Colors.secondary,
  },
  topImage: {
    width: wp(100),
    height: hp(40),
    aspectRatio: 1.5,
    resizeMode: 'cover',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    width: wp(100),
    height: hp(40),
    aspectRatio: 1.5,
    backgroundColor: Colors.white,
    borderBottomWidth: wp(0.4),
    borderColor: Colors.secondary,
  },
  iconContainer: {
    position: 'absolute',
    backgroundColor: Colors.white,
    width: wp(10),
    height: hp(5),
    borderRadius: wp(2),
    top: wp(4),
    left: wp(2),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: wp(0.2),
    borderColor: Colors.primary,
    zIndex: 1,
  },
  contentContainerStyle: {
    alignItems: 'center',
  },
  listStyle: {
    flex: 1,
    width: wp(100),
    marginBottom: hp(6),
  },
  labelHeader: {
    height: heightPercentage(5),
    justifyContent: 'center',
    marginHorizontal: outsideMargin,
  },
  labelText: {
    fontSize: heightPercentage(1.5) + widthPercentage(1.5),
    color: Colors.black,
  },
  headerView: {
    height: heightPercentage(8),
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: widthPercentage(0.4),
    borderColor: Colors.black,
  },
  headerText: {
    fontSize: heightPercentage(1.5) + widthPercentage(1.5),
    color: Colors.black,
  },
  label: {
    fontSize: 20,
    color: Colors.black,
  },
  selectBottun: {
    height: heightPercentage(5),
    paddingHorizontal: outsideMargin,
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectBottunText: {
    fontSize: heightPercentage(1.5) + widthPercentage(1.5),
    color: Colors.black,
  },
  slider: {
    width: '100%',
    height: 30,
  },
  bottunsView: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },

  bottun: {
    height: heightPercentage(5),
    borderWidth: widthPercentage(0.4),
    borderColor: Colors.lightTernary,
    paddingHorizontal: insideMargin,
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    width: '30%',
    marginHorizontal: insideMargin * 0.5,
    marginVertical: insideMargin * 0.5,
    borderRadius: widthPercentage(0.5) + heightPercentage(0.5),
  },
});
