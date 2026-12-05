import { InvokeDataSource } from '@/shared/store/actions/IntegrationActions';
import { DataSourcesIds } from '@/shared/config/env';

export async function VehicleAssessment(payload: any) {
  return InvokeDataSource(DataSourcesIds.VehicleAssessment, payload);
}

export async function insertquotationwrapper(payload: any) {
  return InvokeDataSource(DataSourcesIds.insertquotationwrapper, payload);
}

export async function LoadPolicyCovers(payload: {
  PolicyID: number;
  Serial?: string;
}) {
  return InvokeDataSource(DataSourcesIds.LoadPolicyCovers, payload);
}

export async function LoadCoverPremium(payload: {
  IsBasic?: number;
  DocumentId?: string | number | null | undefined;
  SubjectSerial?: string | number | null | undefined;
}) {
  return InvokeDataSource(DataSourcesIds.GetInterestCoverTypes, payload);
}

export async function InsertPolicyCovers(payload: {
  policyID: number;
  coverTypeId?: number;
  serial: number;
}) {
  return InvokeDataSource(DataSourcesIds.InsertCoverPremiumByID, payload);
}

export async function DeleteCoverPremium(payload: { ID: number }) {
  return InvokeDataSource(DataSourcesIds.DeleteCoverPremium, payload);
}

export async function calculateQuotation(payload: {
  DocumentID: any;
  CheckForApproval: any;
  GetClausesOnCalcuate: any;
}) {
  return InvokeDataSource(DataSourcesIds.CALCULATEQUOTATION, payload);
}

export async function LoadQuotation(payload: { QuotationID: any }) {
  return InvokeDataSource(DataSourcesIds.LOADQUOTATION, payload);
}
