import {StyleSheet} from 'react-native';
import {Colors} from '@/shared/theme/colors';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import {mainpadding} from '@/shared/theme/globalStyles';

export default StyleSheet.create({
  container: {
    backgroundColor: '#000000aa',
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  mainContainer: {
    backgroundColor: 'white',
    margin: hp(2) + wp(2),
    borderRadius: hp(1) + wp(1),
    maxHeight: hp(80),
    overflow: 'hidden',
  },
  topView: {
    borderBottomWidth: hp(0.2),
    borderBlockColor: Colors.lightTernary,
    padding: hp(1.3) + wp(1.3),
    justifyContent: 'space-between',
  },
  infoView: {
    padding: hp(2.5),
    overflow: 'hidden',
  },
  secondContainer: {
    marginVertical: hp(1.5),
  },
  title: {
    fontSize: hp(1.7) + wp(1.7),
    color: Colors.primary,
  },
  bottomView: {
    borderTopWidth: hp(0.2),
    borderBlockColor: Colors.lightTernary,
    padding: hp(1.3) + wp(1.3),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    overflow: 'hidden',
  },
  modalContent: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    maxHeight: hp(80),
    overflow: 'hidden',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: mainpadding * 0.5,
  },
});
