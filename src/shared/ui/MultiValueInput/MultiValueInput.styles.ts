import {StyleSheet} from 'react-native';
import { insideMargin, mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';
import {
  heightPercentage as hp,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    container: {
      width: wp(85),
      alignSelf:'center',
    },
    inputContainer: {
      alignItems: 'center',
      marginBottom: 10,
    },
    input: {
      width: '80%',
      paddingHorizontal: outsideMargin,
    },
    listItem: {
      alignItems: 'center',
      backgroundColor: theme.lightTernary,
      borderRadius: wp(0.5) + hp(0.5),
      marginVertical: insideMargin,
      height: hp(6),
      width:'100%',
      paddingHorizontal:mainpadding
    },
    itemText: {
      flex: 1,
      fontSize: textSize,
      width:'100%',
    },
    removeButton: {
      backgroundColor: '#ff4d4d',
      borderRadius: 5,
      height: hp(3),
      width: hp(3),
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: outsideMargin,
    },
    removeButtonText: {
      color: 'white',
      fontSize: 14,
    },
    btn: {
      backgroundColor: theme.primary,
      width: '20%',
      height: hp(6),
    },

    containerRight: {
      borderRadius: 0,
      borderTopRightRadius: wp(0.5) + hp(0.5),
      borderBottomRightRadius: wp(0.5) + hp(0.5),
      borderLeftWidth: 0,
    },

    containerLeft: {
      borderRadius: 0,
      borderTopLeftRadius: wp(0.5) + hp(0.5),
      borderBottomLeftRadius: wp(0.5) + hp(0.5),
      borderRightWidth: 0,
    },
  });
