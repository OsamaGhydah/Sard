import { StyleSheet } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage as wp } from '@/shared/utils/dimensions';
import { iconColor } from '@/shared/layout/SearchLayout/SearchLayout.styles';
import {
  headerSize,
  outsideMargin,
} from '@/shared/theme/globalStyles';

export default StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'flex-end',
    marginTop: outsideMargin,
  },
  modalView: {
    height: '50%',
    width: '100%',
    backgroundColor: 'white',
    borderTopRightRadius: heightPercentage(4),
    borderTopLeftRadius: heightPercentage(4),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  button: {
    borderRadius: 20,
    padding: 10,
    elevation: 2,
  },
  buttonOpen: {},
  buttonClose: {},
  textStyle: {},
  modalText: {},
  modalHeaderContainer: {
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: wp(0.5),
    borderBottomColor: Colors.lightTernary,
    height: '13%',
    width: '100%',
  },
  fontStyle: {
    fontSize: headerSize,
    color: iconColor,
    fontWeight: 'bold',
    marginHorizontal: outsideMargin + wp(5),
  },
  ScrollView: { flex: 1, width: '100%' },
});
