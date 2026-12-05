import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';
import { StyleSheet } from 'react-native';

export const sharedStyles = StyleSheet.create({
  primaryNextBtn: {
    width: '100%',
    paddingInline: mainpadding,
    marginVertical: outsideMargin,
    backgroundColor: '#1CB3F7',
    elevation: 0,
    shadowOpacity: 0,
    boxShadow: '0px 3px 10px 1px rgba(30, 159, 218, 0.58)',
  },
  secondaryBtn: {
    backgroundColor: 'white',
    width: '100%',
    paddingHorizontal: mainpadding,
    borderWidth: widthPercentage(0.5),
    borderColor: '#E5E7EB',
    elevation: 0,
    fontSize:textSize,

  },
  mainBottomPadding: {
    paddingBottom: heightPercentage(10),
  },
  secondaryTxtStyle: {
    color: Colors.black,
  },
  refuseBtn: {
    fontSize:textSize,
    backgroundColor: 'hsl(351, 82%, 59%)',
    width: '70%',
    paddingHorizontal: mainpadding,
  },
    refuseBtnModal: {
    fontSize:textSize,
    width: '100%',
    backgroundColor: 'hsl(351, 82%, 59%)',
    paddingHorizontal: mainpadding,
  },
  
});
