import {Platform, StyleSheet} from 'react-native';
import GlobalStyles, {
  insideMargin,
  mainpadding,
  textSize,
} from '@/shared/theme/globalStyles';
import {
  heightPercentage as hp,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    container: {
     },
     dropdownButton: {
       ...GlobalStyles.globalInput,
       borderBlockColor: Platform.OS === 'android' ? theme.black : undefined,
       paddingHorizontal: mainpadding,
       justifyContent: 'space-between',
     },
     dropdownButtonText: {
       fontSize: textSize,
     },
     dropdownList: {
       ...GlobalStyles.globalInput,
       marginVertical: insideMargin * 0.5,
       alignItems: 'center',
       alignSelf: 'center',
       height: hp(30),
       maxHeight: hp(30),
       minHeight: hp(4),
       borderRadius: 0,
       borderBottomRightRadius: wp(2),
       borderBottomLeftRadius: wp(2),
     },
     listItem: {
       width: GlobalStyles.globalInput?.width * 0.9,
       height: hp(5) + wp(2),
       borderBottomWidth: wp(0.04) + hp(0.04),
       borderBottomColor: theme.black,
       alignSelf: 'center',
       justifyContent: 'center',
     }, textsContainer: {
       alignItems: 'center',
     }
  });
