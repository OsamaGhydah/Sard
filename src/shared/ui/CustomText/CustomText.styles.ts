import { StyleSheet } from 'react-native'
import { textSize } from '@/shared/theme/globalStyles';
import { Colors } from '@/shared/theme/colors';
export default StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    customFont: {
      fontSize: textSize,
      color:Colors.black
    },
  });