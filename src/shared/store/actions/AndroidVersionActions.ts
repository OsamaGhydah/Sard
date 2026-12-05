import { devLog } from '@/shared/utils/logger';
    import { Linking, NativeModules, Platform } from 'react-native';
  
  export const SET_IS_LATEST_VERSION = 'AndroidVersion/setIsLatestVersion';



  export const setAndroidVersion: any = () => {
    return async (dispatch: any) => {
      try {
        dispatch({type: SET_IS_LATEST_VERSION});

      } catch (error) {
        devLog('fffff error', error);
        // BackHandler.exitApp();
      }
    };
  };
  
  export const storeLink = () => {
    const bundleId = NativeModules.RNDeviceInfo?.bundleId;
    //   const testId = 'com.alnajmah';
    let storeLink = '';
  
    const googlePlayLink = 'https://play.google.com/store/apps/details?id=';
    const appleStoreLink = '';
  
    if (Platform.OS === 'ios') {
      storeLink = appleStoreLink;
    } else if (Platform.OS === 'android') {
      // storeLink = googlePlayLink + testId;
      storeLink = googlePlayLink + bundleId;
    }
    Linking.openURL(storeLink);
  };
  