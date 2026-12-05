import { InternalAxiosRequestConfig } from 'axios';
import { HandleRequest, IsExecludedAPI, IsSecuredAPI, IsValidSignature, decryptData } from '@/shared/lib/crypto';
import { storeState } from '@/shared/store/root';
import {
  CultureId,
  IntegrationPermission,
  PlatformSource,
  SiteId,
} from '@/shared/config/env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { devLog } from '@/shared/utils/logger';

export async function SecurityRequestInterciptor(
  config: InternalAxiosRequestConfig<any>,
): Promise<InternalAxiosRequestConfig<any>> {
  if (IsExecludedAPI(config.url ?? '')) {
    return config;
  } else {
    return HandleRequest(config);
  }
}

export async function SecurityResponseInterciptor(response: any) {
  // debugger

  if (IsExecludedAPI(response.config.url ?? '')) {
    return response;
  } else {
    let A: any = await AsyncStorage.getItem('SecurityKeys');
    let AuthIdFromAsyncStorage = A.AuthId;
    let AES_KeyFromAsyncStorage = A.AES_Key;

    let AuthId = storeState().LocalStorage?.SecurityKeys?.AuthId;
    let AES_Key = storeState().LocalStorage?.SecurityKeys?.AES_Key;

    let newContent = response.data.content
      ? JSON.parse(response.data.content)
      : response.data;
    if (IsSecuredAPI(response.config.url)) {
      return decryptData(
        JSON.parse(newContent),
        AES_Key ? AES_Key : (AES_KeyFromAsyncStorage ?? ''),
        response.data.major_salt,
      ).then((decryptedData: any) => {
        return IsValidSignature(
          decryptedData,
          AuthId ? AuthId : (AuthIdFromAsyncStorage ?? ''),
          response.data.signature,
        )
          .then(() => {
            if (response.data.content) {
              response.data.content = JSON.parse(decryptedData);
            }

            return response;
          })
          .catch(error => {
            // // console.log("INVALID RESPONSE !!!")
            if (response.data.content) {
              response.data.content = 'INVALID RESPONSE !!!';
            }
            return response;
          });
      });
    } else {
      return IsValidSignature(
        response.data.content,
        AuthId ? AuthId : (AuthIdFromAsyncStorage ?? ''),
        response.data.signature,
      )
        .then(() => {
          if (response.data.content) {
            response.data.content = newContent;
          }
          return response;
        })
        .catch(error => {
          // // console.log("INVALID RESPONSE !!!")
          if (response.data.content) {
            response.data.content = 'INVALID RESPONSE !!!';
          }
          return response;
        });
    }
  }
}

export async function ApiWrapperRequestInterciptor(
  config: InternalAxiosRequestConfig<any>,
) {
  let accessToken = storeState().Auth?.UserTokens?.token;
  if (accessToken) {
    // if (true) {
    if (config.headers) config.headers.Authorization = `Bearer ${accessToken}`;
    //  if (config.headers) config.headers.Authorization = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1laWRlbnRpZmllciI6Ijg5MTE2IiwiVXNlclR5cGUiOiJHdWVzdENsaWVudCIsIlVzZXJJbmZvIjoie1wiRnVsbE5hbWVcIjpcIkd1ZXN0XCIsXCJQaG9uZU51bWJlclwiOm51bGwsXCJFbWFpbFwiOlwiYzFjZjY0M2QtOTI2My00MDE1LWEyZGUtNDJlNDAwM2ZhOTc4QGd1ZXN0LkVza2FDTVMuY29tXCIsXCJFbmNvZGVkUGhvbmVOdW1iZXJcIjpudWxsLFwiRW5jb2RlZEVtYWlsXCI6bnVsbCxcIkltYWdlXCI6bnVsbCxcIlVzZXJuYW1lXCI6XCJjMWNmNjQzZC05MjYzLTQwMTUtYTJkZS00MmU0MDAzZmE5NzhAZ3Vlc3QuRXNrYUNNUy5jb21cIixcIkRhdGVPZkJpcnRoXCI6bnVsbH0iLCJ1bmlxdWVfbmFtZSI6ImMxY2Y2NDNkLTkyNjMtNDAxNS1hMmRlLTQyZTQwMDNmYTk3OEBndWVzdC5Fc2thQ01TLmNvbSIsIm5iZiI6MTc1NDMxMjY5NiwiZXhwIjoxOTEyMDc5MDk2fQ.1hTj3epEb_jccVBZEFU4s4owgqc5GUB6fCFtt74fuks";
  }
  config.headers.siteId = SiteId;
  config.headers.cultureId = CultureId;
  config.headers.source = PlatformSource;
  config.headers.IntegrationPermission = IntegrationPermission;
  config.headers.os = Platform.OS == 'ios' ? 3 : 2;
  config.headers.culture = 'ar-JO';

  // TEMP ...
  if (
    config.url == 'Account/EditProfile' ||
    config.url?.includes('Forms/SaveForm') ||
    config.headers?.['Content-Type-New']
  ) {
    config.headers['content-type'] = 'multipart/form-data';
  } else {
    config.headers['content-type'] = 'application/json';
  }

  return config;
}

export async function ApiWrapperResponseInterciptor(response: any) {
  // LOG API'S
  devLog(
    '%c ' +
      response?.config?.method +
      ' | ' +
      response?.config?.url +
      ' | ' +
      'Status: ' +
      response?.status +
      ' API Response: ',
    'background: #222; color: #bada55',
    response,
  );

  // Binary downloads (PDF/XLSX): return raw response, don't unwrap/parse bytes.
  if (response?.config?.responseType === 'arraybuffer') {
    return response;
  }

  let newRes = response?.data?.content ? response.data.content : response?.data;
  if ('No Content Retrieved' == newRes) {
    return null;
  }
  return newRes;
}
