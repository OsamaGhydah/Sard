import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import {
  headerSize,
  mainpadding,
  outsideMargin,
} from '@/shared/theme/globalStyles';
import { StyleSheet } from 'react-native';
import { Colors } from '@/shared/theme/colors';
export const styles = StyleSheet.create({
  mainStepperContainer: { flex: 0.5, padding: mainpadding },
  stepperText: { fontSize: headerSize * 1.5, fontWeight: 'bold' },
  stepperContainer: { flex: 1 },
  mainFormContainer: { flex: 0.5, padding: mainpadding },
  formContainer: { flex: 1 },
  popupFormContainer: {
    width: '100%',
    alignSelf: 'center',
    height: '90%',
    paddingBottom: outsideMargin * 15,
  },
  imageStyle: {
    width: heightPercentage(10) + widthPercentage(10),
    height: heightPercentage(10) + widthPercentage(10),
    borderRadius: 180,
    backgroundColor: Colors.red,
  },
});
