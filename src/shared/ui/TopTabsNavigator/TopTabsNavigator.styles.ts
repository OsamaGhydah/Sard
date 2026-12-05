import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { StyleSheet } from 'react-native';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    tabBarContainer: {
      width: '90%',
      marginHorizontal: '5%',
      // backgroundColor: theme?.lightTernary, // Light background
      height: heightPercentage(6), // Consistent height for the tab bar
      justifyContent: 'center',
      alignItems: 'center',
      borderBottomWidth: heightPercentage(0.1) + widthPercentage(0.1),
      borderBottomColor: theme?.primary, // Light blue border
    },
    tabListContainer: {
      // paddingHorizontal: widthPercentage(5),
      // backgroundColor:'red',
      width: '100%',
      justifyContent: 'space-between',
    },
    tabWrapper: {
      alignItems: 'center',
    },
    tabContainer: {
      justifyContent: 'center',
      alignItems: 'center',
      height: heightPercentage(5),
      width: widthPercentage(25),
    },
    activeTabContainer: {
      // height: '100%',
      // borderBottomWidth: heightPercentage(.15)+widthPercentage(.15),
      // borderBottomColor: theme?.primary, // Blue underline for active tab
    },
    tabText: {
      fontSize: widthPercentage(3.6),
      textAlign: 'center',
      // backgroundColor: 'red',
    },
    activeTabText: {
      color: theme?.primary,
      fontWeight: '600',
    },
    inactiveTabText: {
      color: theme?.darkTernary,
      fontWeight: '400',
    },
    separator: {
      height: '50%',
      width: 1,
      backgroundColor: theme?.lightPrimary, // Light blue separator
      marginHorizontal: widthPercentage(2),
    },
    activeTabBorder: {
      backgroundColor: theme?.primary,
      borderColor:theme?.primary,
      borderRadius:  widthPercentage(180),
      borderWidth: 2,
      width: '60%',
      alignSelf: 'center',
      height: heightPercentage(1.1),
      position: 'absolute',
      bottom: -heightPercentage(1),
    },
  });
