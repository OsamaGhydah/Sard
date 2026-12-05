import { StyleSheet } from 'react-native';
import { heightPercentage } from '@/shared/utils/dimensions';
import { borderRadius, insideMargin, mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';
export const createStyles = (theme?: any) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      minHeight: heightPercentage(100),
      backgroundColor: '#FFFFFF',
    },
    listContent: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 24,
    },
    centerWrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: mainpadding,
      marginTop: outsideMargin * 2,
    },
    card: {
      backgroundColor: theme.ternary,
      borderRadius: borderRadius,
      padding: insideMargin * 2,
      width: '100%',
    },
    cardWrap: {
      paddingBottom: outsideMargin * 2,
    },
    // Row 1
    topRow: {},
    titleWrap: {
      width: '75%',
    },
    locationWrap: {
      width: '25%',
      justifyContent: 'flex-end',
    },
    locationRow: {},
    claimTitle: {
      fontSize: textSize,
      fontWeight: 'bold',
      color: theme.primary,
    },
    // Row 2
    bottomRow: {
      marginTop: outsideMargin,
    },
    date: {
      fontSize: textSize,
      color: theme.orange,
      fontWeight: '200',
      textDecorationLine: 'underline',
    },
    right: {
      alignItems: 'center',
      marginVertical: insideMargin * 0.5,
    },
    amount: {
      fontSize: textSize * 0.8,
      color: theme.black,
    },
    IconText: {
      fontSize: textSize * 0.8,
      color: theme.black,
      marginHorizontal: insideMargin,
    },
    phoneLink: {
      color: theme.blue ?? '#007AFF',
      textDecorationLine: 'underline',
    },
    icon: {
      marginHorizontal: insideMargin * 0.4,
      top: heightPercentage(0.5),
    },
  });
