/******************** Action Types ***************************/
import HttpClient from '@/shared/api/http';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CustomerUserToken,
  GuestUserTokens,
  currentUserForFaceID,
  currentUserForFingerPrint,
} from '@/shared/lib/storageKeys';
import { isChatSupported } from '@/shared/config/env';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { FunctionType } from '@/shared/types/common';
import { requestUserPermission } from '@/shared/lib/notifications';
import { openSnackBar } from '@/shared/utils/helpers';
import { AxiosResponse } from 'axios';
import { UpdateKeyData } from '@/shared/store/actions/LocalStorageActions';
import { REMOVE_NOTIFICATIONS } from '@/shared/store/actions/NotificationActions';
import signalRConnectionManager from '@/shared/lib/signalr/SignalRConnectionManager';
import { removeUserOptions } from '@/shared/store/actions/UserAccountActions';
import { devLog } from '@/shared/utils/logger';

export const START_LOADING = 'AUTH/START_LOADING';
export const END_LOADING = 'AUTH/END_LOADING';
export const SEND_CODE = 'AUTH/SEND_CODE';
export const RESET_SEND_CODE = 'AUTH/RESET_SEND_CODE';
export const SET_TOKENS = 'AUTH/SET_TOKENS';
export const GET_USER_INFORMATION = 'UserAccount/GetUserInformation';
export const USE_AUTH_NAVIGATOR = 'UserAccount/UseAuthNavigator';
export const SET_LANG = 'AUTH/SET_LANG';
export const SET_DRAWER_ACTIVE_SCREEN = 'AUTH/setDrawerActiveScreen';

export const IS_SENDING_ON = 'AUTH/IS_SENDING_ON';
export const IS_SENDING_OFF = 'AUTH/IS_SENDING_OFF';
export const IS_VERIFYING_ON = 'AUTH/IS_VERIFYING_ON';
export const IS_VERIFYING_OFF = 'AUTH/IS_VERIFYING_OFF';
export const iS_REGISTERING_ON = 'AUTH/iS_REGISTERING_ON';
export const iS_REGISTERING_OFF = 'AUTH/iS_REGISTERING_OFF';

/*************************************************************/

// Actions
export const GuestLogin = () => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });
      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Post('Guest/CreateUser', {})
        ?.then(async (res: any) => {
          await AsyncStorage.setItem(GuestUserTokens, JSON.stringify(res));
          var { jwtDecode } = require('jwt-decode');
          var token = res.token;
          var decoded = jwtDecode(token);
          dispatch({ type: GET_USER_INFORMATION, payload: decoded });
          dispatch({ type: SET_TOKENS, payload: res });
          dispatch({ type: END_LOADING });
          // dispatch(GetAndroidVersion());
          dispatch(updateDeviceToken());
        })
        .catch(x => {
          // // console.log('LOGIN ERR<');
          //test
          // dispatch(FetchAsyncStorage())
          // console.log(x , 'GUEST LOGIN');  //TraceLog

          dispatch({ type: END_LOADING });
        });
    } catch (error) {
      // console.log(error , 'GUEST LOGIN');  //TraceLog

      dispatch({ type: END_LOADING });
    }
  };
};

export const SetUserTokens: any = (isUpdatingInfo?: boolean) => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });
      let CustomerTokenObj: any = await AsyncStorage.getItem(CustomerUserToken);
      let CustomerToken = JSON.parse(CustomerTokenObj);
      if (CustomerToken) {
        var { jwtDecode } = require('jwt-decode');
        var token = CustomerToken.token;
        var decoded = jwtDecode(token);
        dispatch({ type: GET_USER_INFORMATION, payload: decoded });
        dispatch({ type: SET_TOKENS, payload: CustomerToken });
        if (!isUpdatingInfo) {
          // dispatch(GetAndroidVersion());
          dispatch(updateDeviceToken());
        }
      } else {
        // console.log('ELSE SET USER TOKEN');  //TraceLog

        let GuestTokenObj: any = await AsyncStorage.getItem(GuestUserTokens);
        let GuestToken: any = JSON.parse(GuestTokenObj);
        //test
        if (!isUpdatingInfo) {
          dispatch(updateDeviceToken());
        }

        if (GuestToken && GuestToken != 'INVALID RESPONSE !!!') {
          // console.log('INVALIDE RESPONSE SETUSERTOKEN' , GuestToken); //TraceLog

          var { jwtDecode } = require('jwt-decode');
          var token = GuestToken.token;
          var decoded = jwtDecode(token);
          dispatch({ type: GET_USER_INFORMATION, payload: decoded });
          dispatch({ type: SET_TOKENS, payload: GuestToken });

          // if (!isUpdatingInfo) {
          //   // dispatch(GetAndroidVersion());
          // }

          dispatch({ type: END_LOADING });
        } else {
          // // console.log('22222222222222222222222222222222222222222222222');
          if (!isUpdatingInfo) {
            dispatch(GuestLogin());
          }
        }
      }

      if (isUpdatingInfo) {
        openSnackBar('User information updated successfully', true);
      }
    } catch (error) {
      if (isUpdatingInfo) {
        openSnackBar('Somthing went wrong _ RT', false, false);
      }
      devLog(error, 'SET USER TOKEN'); //TraceLog
      // dispatch({ type: END_LOADING });
    } finally {
      devLog('Finish Set User Token');
      dispatch({ type: END_LOADING });
    }
  };
};

export const RefreshToken: any = (payload: {
  token: string;
  refreshToken: string;
  expiryDate: string;
}) => {
  return async (dispatch: any, getState: any) => {
    try {
      // // console.log(payload, 'payload of RefreshToken @@@@@@@@@@@@');
      // debugger

      let state: SystemReducerStatesType = getState();
      const isGuest = state.Auth.UserInfo?.isGuestUser;
      let tokenKey: string = CustomerUserToken;
      if (isGuest) {
        tokenKey = GuestUserTokens;
      }
      devLog(payload, 'Payload ... ...', tokenKey, 'Inside Action ..');

      await AsyncStorage.setItem(tokenKey, JSON.stringify(payload));

      dispatch({ type: SET_TOKENS, payload: payload });
    } catch (error) {
      // // console.log(error, 'error of RefreshToken @@@@@@@@@@@@');
    }
  };
};

// export const checkUserTopics: any = () => {
//   return async (dispatch: any, getState: any) => {
//     try {
//       let state: SystemReducerStatesType = getState();
//       const userTopic = 'newTopic';
//       topicListener(userTopic);
//     } catch (error) {}
//   };
// };

export const Logout: any = () => {
  return async (dispatch: any, getState: any) => {
    try {
      let state: SystemReducerStatesType = getState();
      if (!state.Auth.UserInfo?.isGuestUser) {
        await AsyncStorage.removeItem(CustomerUserToken);
      } else {
        await AsyncStorage.removeItem(GuestUserTokens);
      }

      const storageKeys = await AsyncStorage.getAllKeys();
      devLog(storageKeys, 'Storage Keys .');

      devLog();

      dispatch(SetUserTokens());

      logoff();

      dispatch({ type: REMOVE_NOTIFICATIONS });

      dispatch(removeUserOptions());

      if (isChatSupported) {
        signalRConnectionManager.stopAllConnections();
      }
      // dispatch(unsubsribeTopics());
    } catch (error) {
      devLog(error, 'Err on Logout');
    }
  };
};

export const resetSendCode: FunctionType = () => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: resetSendCode });
    } catch (error) {}
  };
};

// export const unsubsribeTopics: any = () => {
//   return async (dispatch: any, getState: any) => {
//     try {
//       removeTopicListener('');
//     } catch (error) {}
//   };
// };

export const updateDeviceToken: any = (cardNumber: string) => {
  // console.log('START FB_REQ_PERM'); //TraceLog

  return async (dispatch: any, getState: any) => {
    try {
      const currentState: SystemReducerStatesType = getState();
      dispatch({ type: START_LOADING });
      let http = new HttpClient();
      let FCMToken = await requestUserPermission();
      // // console.log(FCMToken, 'TOKEN >');

      // notificationListener();
      // const FCMToken = await AsyncStorage.getItem('FCMToken');

      http
        .Post('admin/UpdateDeviceToken', { DeviceToken: FCMToken })
        ?.then((res: any) => {
          // notificationListener();
          // console.log('DEVICE TOKEN_UPDATED'); //TraceLog

          dispatch({ type: END_LOADING });
        })
        .catch((error: any) => {
          // debugger
          // console.log(error  , 'UpdateDevToken'); //TraceLog

          dispatch({ type: END_LOADING });
        });
    } catch (err) {
      // console.log(err , 'UPDATE DEV_TOKEN');  //TraceLog
    }
  };
};

export const loginWithFingerPrint: any = (
  userId: string | number,
  signature: string,
  signaturePayload: string,
) => {
  return async (dispatch: any, getState: any) => {
    const currentState: SystemReducerStatesType = getState();
    // dispatch({type: START_LOADING});
    let http = new HttpClient();

    const payload = {
      userId,
      signature,
      payload: signaturePayload,
    };

    http
      .Post('Account/FingerLogin', { ...payload })
      ?.then(async (res: any) => {
        await AsyncStorage.setItem(
          CustomerUserToken,
          JSON.stringify(res.token),
        );

        var { jwtDecode } = require('jwt-decode');

        var token = res.token.token;

        var decoded = jwtDecode(token);
        dispatch({ type: GET_USER_INFORMATION, payload: decoded });
        dispatch(UseAuthNavigator(false));
        dispatch(SetUserTokens());
      })
      .catch(x => {
        dispatch({ type: END_LOADING });
        // // console.log('CATCH ');
      });
  };
};

export const socialLogin: any = (
  socialToken: string,
  loginProvider: SocialLoginProviderEnum,
) => {
  return async (dispatch: any) => {
    try {
      let retrievedToken: {
        token: string;
        expiryDate: string;
        refreshToken: string;
      } | null = null;

      if (loginProvider == SocialLoginProviderEnum.google) {
        retrievedToken = await handleGoogleLogin(
          { credential: socialToken, roleId: 6, customerGroupId: 1 },
          'Account/GoogleLogin',
        );
      } else if (loginProvider == SocialLoginProviderEnum.facebook) {
        retrievedToken = await handleFacebookLogin(
          { accessToken: socialToken, roleId: 6, customerGroupId: 1 },
          'Account/FacebookLogin',
        );
      } else if (loginProvider == SocialLoginProviderEnum.apple) {
        retrievedToken = await handleAppleLogin(
          socialToken,
          'Account/AppleLogin',
        );
      }

      await AsyncStorage.setItem(
        CustomerUserToken,
        JSON.stringify(retrievedToken),
      );

      var { jwtDecode } = require('jwt-decode');

      var token = retrievedToken?.token;

      var decoded = jwtDecode(token);
      dispatch({ type: GET_USER_INFORMATION, payload: decoded });

      dispatch(UseAuthNavigator(false));

      dispatch(SetUserTokens());
    } catch (error) {
      // API _ Error ;
      // End_loading .
      devLog('Social Login', error);
    }
  };
};

export const handleGoogleLogin = (
  newPayload: any,
  url: string,
): Promise<any> => {
  return new Promise(async (resolve, reject) => {
    let httpClient: HttpClient = new HttpClient();
    try {
      // const payload = {credential: googleToken};
      const loginResponse: any = await httpClient.Post(url, newPayload);
      resolve(loginResponse?.token);
    } catch (err) {
      reject();
      // // console.log(err, 'Err...');
    }
  });
};

export const handleFacebookLogin = (
  newPayload: any,
  url: string,
): Promise<any> => {
  return new Promise(async (resolve, reject) => {
    let httpClient: HttpClient = new HttpClient();
    try {
      // const payload = {accessToken: facebookToken};
      const loginResponse: any = await httpClient.Post(url, newPayload);
      resolve(loginResponse.token);
      // // console.log(loginResponse, '!! Resp');
    } catch (err) {
      // // console.log(err, 'Err...');
      reject();
    }
  });
};

export const handleAppleLogin = (
  appleToken: any,
  url: string,
): Promise<any> => {
  return new Promise(async (resolve, reject) => {
    let httpClient: HttpClient = new HttpClient();

    try {
      const payload = {
        accessToken: appleToken,
        roleId: 6,
        customerGroupId: 1,
      };
      const loginResponse: any = await httpClient.Post(url, payload);
      resolve(loginResponse.token);
    } catch (err) {
      // // console.log(err, 'Err...');
      reject();
    }
  });
};

function logoff(): Promise<AxiosResponse<any, any>> | undefined {
  let http = new HttpClient();
  return http.Post('Account/LogOff', {});
}

export const RefreshTokenFor: any = (
  payload: any,
  isUpdatingInfo?: boolean,
) => {
  return async (dispatch: any) => {
    try {
      dispatch({ type: START_LOADING });

      let httpClient: HttpClient = new HttpClient();
      httpClient
        .Post(`token/refresh`, {
          token: payload.token,
          refreshToken: payload.refreshToken,
        })
        ?.then(async (res: any) => {
          // debugger
          await AsyncStorage.setItem(CustomerUserToken, JSON.stringify(res));
          var { jwtDecode } = require('jwt-decode');
          var token = res.token;

          var decoded = jwtDecode(token);
          dispatch({ type: GET_USER_INFORMATION, payload: decoded });

          dispatch(SetUserTokens(true));
          // openSnackBar('Personal information updated successfully', true);
        })
        .catch(error => {
          dispatch({ type: START_LOADING });
          devLog('eska error', error);
        });
    } catch (error) {
      dispatch({ type: START_LOADING });

      devLog('error', error);
    }
  };
};

export const setLang: any = () => {
  return async (dispatch: any, getState: any) => {
    let lang: any = await AsyncStorage.getItem('lang');
    dispatch({ type: SET_LANG, payload: lang });
  };
};

export const UseAuthNavigator: any = (payload: any) => {
  return async (dispatch: any) => {
    dispatch({ type: USE_AUTH_NAVIGATOR, payload: payload });
  };
};

export const enableFingerPrint: any = (publicKey: string) => {
  return async (dispatch: any, getState: any) => {
    const currentState: SystemReducerStatesType = getState();

    // // // console.log(currentState.Auth.UserInfo?.userId);
    const userId = currentState.Auth.UserInfo?.userId;

    await AsyncStorage.setItem(
      currentUserForFingerPrint,
      JSON.stringify(userId),
    );
    UpdateKeyData(currentUserForFingerPrint, userId);

    let http = new HttpClient();
    http
      .Post('Account/EnableFingerPrint', { publicKey })
      ?.then((res: any) => {
        dispatch({ type: END_LOADING });
      })
      .catch(erorr => {
        dispatch({ type: END_LOADING });
      });
  };
};

export const enableFaceID: any = (publicKey: string) => {
  return async (dispatch: any, getState: any) => {
    const currentState: SystemReducerStatesType = getState();

    // // // console.log(currentState.Auth.UserInfo?.userId);
    const userId = currentState.Auth.UserInfo?.userId;

    await AsyncStorage.setItem(currentUserForFaceID, JSON.stringify(userId));
    UpdateKeyData(currentUserForFaceID, userId);

    let http = new HttpClient();
    http
      .Post('Account/EnableFingerPrint', { publicKey })
      ?.then((res: any) => {
        dispatch({ type: END_LOADING });
      })
      .catch(erorr => {
        dispatch({ type: END_LOADING });
      });
  };
};

export const cancelFaceID: any = () => {
  return async (dispatch: any, getState: any) => {
    // const currentState: SystemReducerStatesType = getState();
    // const userId = currentState.Auth.UserInfo?.userId;

    let http = new HttpClient();
    http
      .Put('Account/DisableFingerPrint', {})
      ?.then(async (res: any) => {
        dispatch({ type: END_LOADING });
        await AsyncStorage.removeItem(currentUserForFaceID);
        UpdateKeyData(currentUserForFaceID, null);
      })
      .catch(erorr => {
        dispatch({ type: END_LOADING });
      });
  };
};

export const cancelFingerPrint: any = () => {
  return async (dispatch: any, getState: any) => {
    // const currentState: SystemReducerStatesType = getState();
    // const userId = currentState.Auth.UserInfo?.userId;

    let http = new HttpClient();
    http
      .Put('Account/DisableFingerPrint', {})
      ?.then(async (res: any) => {
        dispatch({ type: END_LOADING });
        await AsyncStorage.removeItem(currentUserForFingerPrint);
        UpdateKeyData(currentUserForFingerPrint, null);
      })
      .catch(erorr => {
        dispatch({ type: END_LOADING });
      });
  };
};

export const EndLoading: any = () => {
  return async (dispatch: any, getState: any) => {
    dispatch({ type: END_LOADING });
  };
};

export const StartLoading: any = () => {
  return async (dispatch: any, getState: any) => {
    dispatch({ type: START_LOADING });
  };
};

export const setSendingOn: any = () => {
  return async (dispatch: any) => {
    dispatch({ type: IS_SENDING_ON });
  };
};

export const setSendingOff: any = () => {
  return async (dispatch: any) => {
    dispatch({ type: IS_SENDING_OFF });
  };
};

export const setVerifyingOn: any = () => {
  return async (dispatch: any) => {
    dispatch({ type: IS_VERIFYING_ON });
  };
};

export const setVerifyingOff: any = () => {
  return async (dispatch: any) => {
    dispatch({ type: IS_VERIFYING_OFF });
  };
};
//
export const setIsRegisteringOn: any = () => {
  return async (dispatch: any) => {
    dispatch({ type: iS_REGISTERING_ON });
  };
};

export const setIsRegisteringOff: any = () => {
  return async (dispatch: any) => {
    dispatch({ type: iS_REGISTERING_OFF });
  };
};

export enum SocialLoginProviderEnum {
  google = 1,
  facebook = 2,
  apple = 3,
}
