// useAdditionalInfo.ts
import {useCallback, useState} from 'react';
import {
  isBiometricEnabledForLogin,
  performBiometricLogin,
} from '@/shared/hooks/useBiometricAuth';
import appleAuth, { appleAuthAndroid } from '@invertase/react-native-apple-authentication';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { socialLogin, SocialLoginProviderEnum } from '@/shared/store/actions/AuthActions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { LoginManager, AccessToken } from 'react-native-fbsdk-next';
import { useDispatch, useSelector } from 'react-redux';
import uuid from 'react-native-uuid';
import { devLog } from '@/shared/utils/logger';


export const useLogin = (dataType?: any) => {
  const [isFingerPrintAvailable, setIsFingerPrintAvailable] = useState(false);
  const [loading, setIsLoloading] = useState(false);
  const dispatch = useDispatch();

  const loadBiometricAvailability = useCallback(async () => {
    try {
      const isEnabled = await isBiometricEnabledForLogin();
      setIsFingerPrintAvailable(isEnabled);
    } catch {
      setIsFingerPrintAvailable(false);
    }
  }, []);

  const checkFingerPrint = useCallback(async () => {
    await performBiometricLogin(dispatch);
  }, [dispatch]);

  const signIn = async () => {
    try {
      const hasPlayServices = await GoogleSignin.hasPlayServices();

      const userInfo = await GoogleSignin.signIn();
      devLog(userInfo, 'UserInfo');

      // Check if idToken is available, or if the token should be retrieved using another method
      const token = await GoogleSignin.getTokens();
      devLog(token, 'TOKEN !');

      // Ensure that userInfo.idToken or token.idToken is available
      dispatch(socialLogin(token.idToken, SocialLoginProviderEnum.google));
    } catch (error: any) {
      devLog(error, 'ERR ');

      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        devLog('User cancelled the login flow');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        devLog('Operation is in progress already');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        devLog('Play services not available or outdated');
      } else {
        devLog('Some other error happened');
      }
    }
  };

  const onAppleButtonPress = async (isIos: boolean = false) => {
    try {
      setIsLoloading(true);
      if (isIos) {
        const appleAuthRequestResponse = await appleAuth.performRequest({
          requestedOperation: appleAuth.Operation.LOGIN,
          // Note: it appears putting FULL_NAME first is important, see issue #293
          requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
        });

        // get current authentication state for user
        // /!\ This method must be tested on a real device. On the iOS simulator it always throws an error.
        const credentialState = await appleAuth.getCredentialStateForUser(
          appleAuthRequestResponse.user,
        );

        // use credentialState response to ensure the user is authenticated
        if (credentialState === appleAuth.State.AUTHORIZED) {
          // user is authenticated
          // // console.log(appleAuthRequestResponse, 'Res ...');
          // // console.log(credentialState, '_____');
          dispatch(
            socialLogin(
              appleAuthRequestResponse.authorizationCode,
              SocialLoginProviderEnum.apple,
            ),
          );
        }
        setIsLoloading(false);
      } else {
        // Generate secure, random values for state and nonce
        const rawNonce = uuid.v4();
        const state = uuid.v4();

        // Configure the request
        appleAuthAndroid.configure({
          // The Service ID you registered with Apple
          clientId: 'com.eskadenia.aghatiweb.login',

          // Return URL added to your Apple dev console. We intercept this redirect, but it must still match
          // the URL you provided to Apple. It can be an empty route on your backend as it's never called.
          redirectUri: 'https://aghatiweb.eskadenia.com/login',

          // The type of response requested - code, id_token, or both.
          responseType: appleAuthAndroid.ResponseType.ALL,

          // The amount of user information requested from Apple.
          scope: appleAuthAndroid.Scope.ALL,

          // Random nonce value that will be SHA256 hashed before sending to Apple.
          nonce: rawNonce.toString(),

          // Unique state value used to prevent CSRF attacks. A UUID will be generated if nothing is provided.
          state: state.toString(),
        });

        // Open the browser window for user sign in
        const response = await appleAuthAndroid.signIn();
        // // console.log(response, 'Res');
        dispatch(socialLogin(response.code, SocialLoginProviderEnum.apple));
        // Send the authorization code to your backend for verification
        setIsLoloading(false);
      }
    } catch (err) {
      setIsLoloading(false);
    }
  };

  const _loginFacebook = () => {
    setIsLoloading(true);
    LoginManager.logInWithPermissions(['public_profile', 'email']).then(
      result => {
        if (result.isCancelled) {
          setIsLoloading(false);
        } else {
          AccessToken.getCurrentAccessToken()
            .then((data: any) => {
              //do anything with data.accessToken
              const token = data.accessToken.toString();
              dispatch(socialLogin(token, SocialLoginProviderEnum.facebook));
              LoginManager.logOut();
              // // console.log('AFTER LOG OUT');
              setIsLoloading(false);
            })
            .catch(() => {
              setIsLoloading(false);
            });
        }
      },
      function () {
        setIsLoloading(false);
      },
    );
  };

  const isloading: boolean = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isloading,
  );


  return {
    isloading,
    _loginFacebook,
    onAppleButtonPress,
    signIn,
    checkFingerPrint,
    loadBiometricAvailability,
    loading,
    isFingerPrintAvailable,
  };
};
