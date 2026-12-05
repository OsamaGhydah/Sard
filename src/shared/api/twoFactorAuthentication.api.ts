import HttpClient from '@/shared/api/http';

// Verifies the code sent during a two-factor login.
// On success the backend returns the same payload as Account/login
// (token etc.), so it can go straight into continueAfterLogin.
export const verifyTwoFactorAuthentication = (payload: {
  Code: string;
  Provider: string | number;
  Purpose: string;
  Username: string;
}) => {
  const client = new HttpClient();
  return client.Post(
    'TwoFactorAuthentication/VerifyTwoFactorAuthentication',
    payload,
  );
};
