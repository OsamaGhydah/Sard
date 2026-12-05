import { StyleSheet } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { insideMargin, outsideMargin } from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    main: {
      flexGrow: 1,
      // paddingBottom: insets?.bottom ?? 0,
    },

    mainContainer: { flex: 1, marginVertical: outsideMargin },

    card: {
      width: widthPercentage(90),
      alignSelf: 'center',
      marginVertical: insideMargin,
    },

    mainCard: {
      height: heightPercentage(7),
    },

    iconView: {
      width: '20%',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
    },
    textView: { width: '80%', alignItems: 'center', height: '100%' },
  });
