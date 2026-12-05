import { addUpdateUserOptions, login } from '@/shared/api/account.api';
import { GET_USER_INFORMATION, SetUserTokens, UseAuthNavigator } from '@/shared/store/actions/AuthActions';
import { storeDispatch } from '@/shared/store/root';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomerUserToken } from '@/shared/lib/storageKeys';
import { devLog } from '@/shared/utils/logger';

let { jwtDecode } = require('jwt-decode');

export const dcmsLogin = async (username: string, password: string) => {
  try {
    return await login(username, password);
  } catch (err) {
    throw err;
  }
};

export const updateUserOptions = async (
  userName: string,
  userOptions: any[],
) => {
  return await addUpdateUserOptions(userName, userOptions);
};

export const continueAfterLogin = async (loginRes: any) => {
  //
  devLog(loginRes, 'Login Res');

  devLog(loginRes.token, 'User Token');

  await AsyncStorage.setItem(
    CustomerUserToken,
    JSON.stringify(loginRes?.token),
  );

  const token = loginRes.token.token;

  const decoded = jwtDecode(token);

  storeDispatch({ type: GET_USER_INFORMATION, payload: decoded });

  storeDispatch(UseAuthNavigator(false));

  storeDispatch(SetUserTokens());
};
