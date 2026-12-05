import HttpClient from '@/shared/api/http';

const controllerPath = 'JIF';

export const GetVehicleApi = (payload: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(`${controllerPath}/GetVehicle`, payload);
};

export const GetPolicyApi = (payload: any) => {
  const client: HttpClient = new HttpClient();
  return client.Post(`${controllerPath}/GetPolicy`, payload);
};

