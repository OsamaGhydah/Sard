import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  BaseUrl,
  IntegrationPermission,
  SiteId,
  enableCipherSecurity,
} from '@/shared/config/env';
import { Nullable } from '@/shared/types/common';
import createAuthRefreshInterceptor from 'axios-auth-refresh';
import { Logout, RefreshToken } from '@/shared/store/actions/AuthActions';
import { storeState, storeDispatch } from '@/shared/store/root';
import {
  ApiWrapperRequestInterciptor,
  ApiWrapperResponseInterciptor,
  SecurityRequestInterciptor,
  SecurityResponseInterciptor,
} from '@/shared/api/interceptors';
import { ShackHands } from '@/shared/lib/crypto';
import { devLog } from '@/shared/utils/logger';

export default class HttpClient {
  static axiosInstance: Nullable<AxiosInstance> = null;
  static refreshTokenPromise: Nullable<Promise<any>> = null;

  constructor() {
    if (!HttpClient.axiosInstance) {
      HttpClient.axiosInstance = this.SetAxiosInstance();
    }

    createAuthRefreshInterceptor(
      HttpClient.axiosInstance,
      this.refreshAuthLogic.bind(this),
      {
        pauseInstanceWhileRefreshing: true,
        // statusCodes: [412], // Temp
        statusCodes: [412, 401],
        interceptNetworkError: true,
      },
    );
  }

  Get(url: string): Promise<AxiosResponse<any>> | undefined {
    return HttpClient.axiosInstance?.get(url);
  }

  Delete(url: string): Promise<AxiosResponse<any>> | undefined {
    return HttpClient.axiosInstance?.delete(url);
  }

  Put(url: string, payload: any, headers: object = {}) {
    return HttpClient.axiosInstance?.put(url, payload, {
      headers: headers,
    });
  }

  Post(url: string, payload: any, headers: object = {}) {
    return HttpClient.axiosInstance?.post(url, payload, { headers: headers });
  }

  // For endpoints that return raw binary files (PDF/XLSX) instead of JSON.
  // Receives untouched bytes so they aren't corrupted by UTF-8/JSON parsing.
  PostBinary(url: string, payload: any, headers: object = {}) {
    return HttpClient.axiosInstance?.post(url, payload, {
      headers: headers,
      responseType: 'arraybuffer',
    });
  }

  SetAxiosInstance() {
    const axiosInstance = axios.create({
      baseURL: BaseUrl,
    });

    if (enableCipherSecurity) {
      axiosInstance.interceptors.response.use(SecurityResponseInterciptor);

      axiosInstance.interceptors.request.use(
        SecurityRequestInterciptor,
        this.ErrorHandling,
      );
    }

    axiosInstance.interceptors.request.use(
      ApiWrapperRequestInterciptor,
      this.ErrorHandling,
    );

    axiosInstance.interceptors.response.use(
      ApiWrapperResponseInterciptor,
      this.ErrorHandling,
    );

    return axiosInstance;
  }

  ErrorHandling(error: any) {
    // LOG ERR .
    devLog('errrrrrrrrrrrrr', error.response);

    devLog(
      `%c ${error?.config?.method} | ${error?.config?.url} | Code : ${error?.code} | Status: ${error?.response?.status} | Error Message: ${error?.response?.data?.message} | API Response Error: `,
      'background: #FCDBE3; color: #F36E8F',
      error,
    );
    return Promise.reject(error);
  }

  async refreshAuthLogic(failedRequest: any) {
    devLog('Inside Refresh Auth ...');

    if (failedRequest.response.status === 412) {
      return ShackHands(BaseUrl, SiteId, axios, failedRequest)
        .then((response: any) => {
          failedRequest.response.config.headers.Authorization = `Bearer ${response.token}`;
          return Promise.resolve();
        })
        .catch(error => {
          devLog('Error handling 412 response:', error);
          storeDispatch(Logout());
          return Promise.reject(error);
        });
    } else if (failedRequest.response.status === 401) {
      devLog('refreshAuthLogic Start', failedRequest.response.status);
      devLog('refreshTokenPromise:', HttpClient.refreshTokenPromise);
      if (!HttpClient.refreshTokenPromise) {
        const data = {
          token: storeState().Auth?.UserTokens?.token,
          refreshToken: storeState().Auth?.UserTokens?.refreshToken,
        };
        devLog('Refreshing with data:', data);

        const options: any = {
          method: 'POST',
          data,
          url: `${BaseUrl}token/refresh`,
          headers: { siteId: SiteId },
        };
        devLog('Refresh Options:', options);

        if (!enableCipherSecurity) {
          options.headers.IntegrationPermission = IntegrationPermission;
        }

        HttpClient.refreshTokenPromise = axios(options)
          .then(tokenRefreshResponse => {
            // const data = tokenRefreshResponse.data.content;
            const data: any = tokenRefreshResponse.data.content;
            devLog('Refresh Success:', tokenRefreshResponse.data); // 👈👈 Add this

            // console.log('AFTER REFRESHING .'); //TraceLog
            // console.log(failedRequest.response); //TraceLog

            storeDispatch(
              RefreshToken({
                token: data?.token,
                refreshToken: data?.refreshToken,
                expiryDate: data?.expiryDate,
              }),
            );
            devLog(
              'Before Empty Promise Refresh , After Calling Dispatch .',
            ); //TraceLog

            HttpClient.refreshTokenPromise = null;

            // Retry the original request with new token
            // console.log('Retry .....'); //TraceLog

            failedRequest.response.config.headers.Authorization = `Bearer ${data.token}`;
            return axios(failedRequest.response.config);
          })
          .catch(error => {
      
            devLog('Refresh Failed:', error); //
            if (error?.config?.url.includes('token/refresh')) {
              storeDispatch(Logout());
              HttpClient.refreshTokenPromise = null;
            }
            return Promise.reject(error);
          });
      }

      return HttpClient.refreshTokenPromise.catch(error => {
        devLog(error, 'RefreshToken Promise');

        return Promise.reject(error);
      });
    } else {
      return Promise.reject(failedRequest);
    }
  }
}
