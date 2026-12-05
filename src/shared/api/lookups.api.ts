import HttpClient from '@/shared/api/http';

const controllerPath = 'LookupAPI';

export const GetAllLookupValuesByLookupId = (id: number | string) => {
  const client: HttpClient = new HttpClient();
  return client
    .Get(`${controllerPath}/GetAllLookupValuesByLookupId/${id}`)
    ?.then((res: any) => res?.lookupValuesList ?? res);
};
