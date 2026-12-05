import { StyleSheet } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

const RAIDUS = widthPercentage(100) * 0.6;

export const createStyles = (theme?: any, Height?: number) =>
  StyleSheet.create({
    container: {
      position: 'absolute',
      top: 0,
      left: 0,
      zIndex: 101,
      width: widthPercentage(100),
      height: heightPercentage(100) -(Height?Height:0),
      // height: heightPercentage(100),
      alignItems: 'center',
      justifyContent: 'center',
      alignContent: 'center',
    },
    mainContainer: {
      flex: 1,
      width: '100%',
      height: '100%',
    },
    AghatiLogoContainer: {
      alignSelf: 'center',
      width: RAIDUS,
      height: RAIDUS,
      borderRadius: RAIDUS / 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    decoreIconBack: {
      width: '100%',
      height: '100%',
      alignSelf: 'center',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'absolute',
    },
    textView: {
      alignSelf: 'center',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 0.9,
    },
    topDecoreIcon: {
      width: RAIDUS * 2.5,
      height: RAIDUS * 2.5,
      borderRadius: (RAIDUS * 2.5) / 2,
      position: 'absolute',
      top: heightPercentage(-15),
      right: widthPercentage(100) / 4,
    },
    bottomDecoreIcon: {
      width: RAIDUS * 2.5,
      height: RAIDUS * 2.5,
      borderRadius: (RAIDUS * 2.5) / 2,
      position: 'absolute',
      bottom: heightPercentage(-15),
      left: widthPercentage(100) / 4,
    },
    //   container: {
    //     alignItems: 'center',
    //     justifyContent: 'center',
    //     height: heightPercentage(60),
    //   },
  });
