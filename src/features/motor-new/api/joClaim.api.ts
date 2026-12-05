import HttpClient from '@/shared/api/http';

const controllerPath = 'JoClaim';

export const JoClaim = (payload: any, cardId: any) => {
  const client: HttpClient = new HttpClient();
  return client.Post(`${controllerPath}/${cardId}`, payload);
};
