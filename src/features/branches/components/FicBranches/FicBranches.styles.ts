import { StyleSheet } from 'react-native';
import GlobalStyles, {
  insideMargin,
  mainpadding,
  textSize,
} from '@/shared/theme/globalStyles';
import { Colors } from '@/shared/theme/colors';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    card: {
      padding: mainpadding,
    },
    cardHeader: {
      alignItems: 'center',
      marginBottom: insideMargin,
    },
    sectionTitle: {
      flex: 1,
      fontSize: textSize,
      fontWeight: '700',
      color: theme.balck,
    },
    editLink: {
      fontSize: textSize,
      color: theme.orange,
      fontWeight: '600',
    },

    main: {
      flexGrow: 1,
    },
    btn: {
      ...GlobalStyles.globalButton2,
    },

    screenContainer: {},
    listStyle: {
      flex: 1,
    },
    contentContainerStyle: {
      alignItems: 'center',
    },
      headerWrap: {
      paddingHorizontal: insideMargin,
      paddingBottom: insideMargin,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: Colors.black ?? '#222',
    },
  });
