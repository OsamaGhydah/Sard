import {CultureId} from '@/shared/config/env';
import HttpClient from '@/shared/api/http';

export const GetAllFormItemsForWeb = (formItemId: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(`Pricing/GetAllFormItemsForWeb/${CultureId}/${1}`, {
    formItemIds: [formItemId],
    type: null,
  });
};
export const submitForm = (formItemId: any, data: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(`Pricing/Submit`, {
    formItemId: formItemId,
    culture: CultureId,
    Data: data,
  });
};
