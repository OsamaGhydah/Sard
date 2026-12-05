import { DataSourcesIds } from '@/shared/config/env';
import { InvokeDataSource } from '@/shared/store/actions/IntegrationActions';

export async function GetAllAreas(payload: any = {}) {
  return InvokeDataSource(DataSourcesIds.GetAllAreas, payload);
}

export async function GetNationalities(payload: any = {}) {
  return InvokeDataSource(DataSourcesIds.GetNationalities, payload);
}

export async function getLead(payload: any) {
  return InvokeDataSource(DataSourcesIds.getLead, payload);
}

export async function insertLead(payload: any) {
  return InvokeDataSource(DataSourcesIds.insertLead, payload);
}

export async function getCodesByMajorCode(payload: any) {
  return InvokeDataSource(DataSourcesIds.GetCodesByMajorCode, payload);
}

export async function uploadCrmAttachment(payload: any) {
  return InvokeDataSource(DataSourcesIds.CRMAttachments, payload);
}


export async function LoadQuotation(payload: { QuotationID: any }) {
  return InvokeDataSource(DataSourcesIds.LOADQUOTATION, payload);
}
