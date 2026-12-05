import HttpClient from '@/shared/api/http';
import { Linking } from 'react-native';
import { devLog } from '@/shared/utils/logger';

let originLocation: any = null;

export const InvokeAPI = (dataSourceId: Number, payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post('ApiInvoker/Invoke/' + dataSourceId, payload);
};

export const InvokeDataSourceWithFiles = (
  dataSourceId: Number,
  payload: any,
) => {
  let client: HttpClient = new HttpClient();

  return client.Post(`ApiInvoker/InvokeWithFiles/${dataSourceId}`, payload, {
    'Content-Type-New': 'multipart/form-data',
  });
};

const getOrigin = () => {
  return Linking.getInitialURL()
    .then(url => {
      if (url) {
        const parsedUrl = new URL(url);
        return parsedUrl.origin;
      }
      return null;
    })
    .catch(error => {
      devLog('Error getting origin:', error);
      return null;
    });
};

// Example usage:
getOrigin().then(origin => {
  // // console.log('Origin:', origin);
  originLocation = origin;
});
