import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { textSize } from '@/shared/theme/globalStyles';
import { StyleSheet } from 'react-native';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.ternary,
      borderRadius: widthPercentage(1.5) + heightPercentage(1.5),
      padding: widthPercentage(4),
      marginVertical: heightPercentage(1),
      height: heightPercentage(15),
    },
    firstRow: {
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
      height: '50%',
    },
    statusBadge: {
      paddingHorizontal: widthPercentage(3),
      paddingVertical: heightPercentage(0.5),
      borderRadius: heightPercentage(180),
      height: heightPercentage(2.5) + widthPercentage(2.5),
      width: heightPercentage(2.5) + widthPercentage(2.5),
      alignItems: 'center',
      justifyContent: 'center',
      opacity: 0.3,
    },
    halfStatusBadge: {
      borderRadius: heightPercentage(180),
      height: heightPercentage(1.5) + widthPercentage(1.5),
      width: heightPercentage(1.5) + widthPercentage(1.5),
      opacity: 0.6,
    },
    activeBadge: {
      backgroundColor: theme.darkGreen,
      borderWidth: heightPercentage(0.2) + widthPercentage(0.2),
      borderColor: theme.darkGreen,
    },
    expiredBadge: {
      backgroundColor: theme.darkRed,
      borderWidth: heightPercentage(0.2) + widthPercentage(0.2),
      borderColor: theme.darkRed,
    },
    statusText: {
      fontSize: textSize,
    },
    activeText: {
      color: theme.green,
    },
    expiredText: {
      color: theme.red,
    },
    title: {
      fontSize: textSize * 1.1,
      fontWeight: 'bold',
      width: '30%',
    },
    titleContainer: {
      marginTop: heightPercentage(1),
      width: '80%',
      height: '100%',
    },
    dateText: {
      fontSize: textSize * 0.9,
      color: theme.black,
    },
    dateContainer: {
      width: '100%',
      height: '25%',
      alignItems: 'center',
    },
    threeDotsContainer: {
      width: '7%',
      height: '100%',
    },
    statusContainer: { width: '10%', height: '100%' },
    subTitle: {
      fontSize: textSize * 1.1,
      fontWeight: 'bold',
      width: '70%',
    },
    textContainer: { width: '70%' },
  });
