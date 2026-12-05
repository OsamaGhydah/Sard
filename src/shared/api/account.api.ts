import {
  CustomerAuthorizedGroups,
  SendCodeEmailTemplate,
  SMSProvider,
} from '@/shared/config/env';
import HttpClient from '@/shared/api/http';

const controllerPath = 'Account';

export const login = (username: string, password: string) => {
  const httpClient = new HttpClient();

  return httpClient.Post(controllerPath + '/login', {
    username: username,
    password: password,
    authorizedGroups: CustomerAuthorizedGroups,
    loginType: 0,
    additionalInfoValue: 'Mobile APP',
    fromGoogleOrFacebook: false,
  });
};

export const addUpdateUserOptions = (username: string, userOptions: any[]) => {
  const httpClient = new HttpClient();

  return httpClient.Post(
    controllerPath + `/AddUpdateUserOptions/${username}`,
    userOptions,
  );
};

export const checkUserOptionValidations = async (validationArray: any[]) => {
  const httpClient = new HttpClient();
  return await httpClient.Post(
    controllerPath + '/CheckUserOptionValidation',
    validationArray,
  );
};

export const GetUserInfo = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post('Account/GetUserInfo', payload);
};

export const sendCode = (
  SelectedProvider: number | string,
  userInfo: any,
  username: string,
  purpose?: string,
  validateUser: boolean = false,
) => {
  let Client: HttpClient = new HttpClient();
  return Client.Post('Account/SendCode', {
    SelectedProvider: SelectedProvider,
    SMSProvider: SMSProvider,
    WhatsAppProvider: 1,
    EmailTemplateId: SendCodeEmailTemplate,
    Username: username,
    Purpose: purpose ? purpose : 'Forgot',
    ValidateUser: validateUser,
    Value:
      SelectedProvider === 1
        ? userInfo.phoneNumber ||
          userInfo?.mobileNo ||
          userInfo.encodedPhoneNumber
        : userInfo.email || userInfo.encodedEmail || userInfo?.userName,
  });
};

export const verifyCode = (payload: {
  Code: string;
  Provider: string | number;
  Purpose: string;
  Username: string;
}) => {
  let client: HttpClient = new HttpClient();
  return client.Post('Account/VerifyCode', payload);
};

export const resetPassword = (payload: {
  Code: string;
  Password: string;
  ConfirmPassword: string;
  IsResetPassword: boolean;
  Purpose: string;
  Username: string;
}) => {
  let client: HttpClient = new HttpClient();
  return client.Post('Account/ResetPassword', payload);
};
