import HttpClient from '@/shared/api/http';

export const isValidPassword = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post('PasswordPolicy/IsValidPassword', payload);
};
