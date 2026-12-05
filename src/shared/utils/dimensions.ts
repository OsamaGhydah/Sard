import { NativeModules, Dimensions } from 'react-native';
const { StatusBarManager } = NativeModules;
/************** Width **************/

export const widthPercentage = (
  width:number,
  containerWidth = Dimensions.get('window').width,
) => {
  // based on container
  // the default is device width
  return (containerWidth / 100) * (width);
};

/************** Height **************/

export const heightPercentage = (
  height:number,
  containerHeight = Dimensions.get('window').height,
) => {
  return ((containerHeight-(StatusBarManager?.HEIGHT||0)) / 100) * (height);
};
