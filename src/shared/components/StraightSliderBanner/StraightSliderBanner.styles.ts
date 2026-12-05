import { StyleSheet } from 'react-native';
import {heightPercentage, widthPercentage} from '@/shared/utils/dimensions';
import {Colors} from '@/shared/theme/colors';
import {headerSize, insideMargin} from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any, height?: number) =>
  StyleSheet.create({
    slider: {
      width: widthPercentage(80),
      height: height ? height : heightPercentage(15),
      // position: 'absolute',
      bottom: 0,
      // marginLeft: widthPercentage(100) / 2,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
    },
    SliderContainer: {
      // borderRadius: widthPercentage(100),
      // width: widthPercentage(200),
      // height: widthPercentage(200),
      // marginLeft: -(widthPercentage(50)) ,
      // position: 'absolute',
      // bottom: 0,
      // overflow: 'hidden'
    },

    bannerImage: {
      width: widthPercentage(60),
      height: height ? height * 0.7 : heightPercentage(15) * 0.7,
      borderRadius: widthPercentage(2),
      resizeMode: 'contain', // or 'contain' if you don’t want cropping
      // If you see weird cropping, try 'contain' or 'center'
    },

    button: {
      width: '15%',
      height: heightPercentage(5),
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonText: {
      color: Colors?.primary,
      textDecorationLine: 'underline',
      marginHorizontal: insideMargin,
    },
    textContainer: {
      alignItems: 'center',
      alignSelf: 'center',
      color: Colors.black,
      fontSize: headerSize,
    },

    rightButtonContainer: {
      position: 'absolute',
      right: 0,
      top: widthPercentage(15),
    },

    leftButtonContainer: {
      position: 'absolute',
      left: 0,
      top: widthPercentage(15),
    },
    linkButtonContainer: {position: 'absolute', right: 0, bottom: 0},

    imageContainer: {
      width: widthPercentage(80),
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
