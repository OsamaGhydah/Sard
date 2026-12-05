import { shippingOrder } from '@/shared/api/apiInvokerController';
import { InvokeDataSource } from '@/shared/store/actions/IntegrationActions';
import { DataSourcesIds } from '@/shared/config/env';
import {
  CalculateQuotationRequest,
  CalculateQuotationResponse,
  DoRenewalToQuotationRequest,
  DoRenewalToQuotationResponse,
  InsertPolicyFeesAmountRequest,
  InsertPolicyFeesAmountResponse,
  LoadPolicyRequest,
  LoadPolicyResponse,
  LoadQuotationRequest,
  LoadQuotationResponse,
  RenewalApiStatus,
} from '@/features/motor-common/types';

/** Backend user the renewal invoker expects for data source 92. */
export const RENEWAL_USER_NAME = 'ESKAADMIN';

/**
 * Invoker responses are sometimes wrapped in a `content` envelope and sometimes
 * returned directly, so every reader has to unwrap defensively.
 */
export function unwrapResponse<T>(response: unknown): T {
  const root = response as { content?: unknown } | null | undefined;
  return ((root && typeof root === 'object' && 'content' in root
    ? root.content
    : root) ?? {}) as T;
}

/** Status codes come back as either `1` or `"1"` depending on the data source. */
export function isSuccessStatus(status?: RenewalApiStatus | null): boolean {
  if (!status || status.StatusCode == null) return false;
  return Number(status.StatusCode) === 1;
}

export function getStatusReason(
  status?: RenewalApiStatus | null,
): string | undefined {
  const reason = status?.Reason;
  return typeof reason === 'string' && reason.trim() !== ''
    ? reason.trim()
    : undefined;
}

/** Data source 94 - loads the policy the renewal is based on. */
export async function loadPolicy(
  payload: LoadPolicyRequest,
): Promise<LoadPolicyResponse> {
  const res = await InvokeDataSource(DataSourcesIds.LoadPolicy, payload);
  return unwrapResponse<LoadPolicyResponse>(res);
}

/** Data source 92 - converts the policy into a renewal quotation. */
export async function doRenewalToQuotation(
  payload: DoRenewalToQuotationRequest,
): Promise<DoRenewalToQuotationResponse> {
  const res = await InvokeDataSource(
    DataSourcesIds.DoRenewalToQuotation,
    payload,
  );
  return unwrapResponse<DoRenewalToQuotationResponse>(res);
}

/** Data source 93 - inserts the fees of the renewal quotation. */
export async function insertPolicyFeesAmount(
  payload: InsertPolicyFeesAmountRequest,
): Promise<InsertPolicyFeesAmountResponse> {
  const res = await InvokeDataSource(
    DataSourcesIds.InsertPolicyFeesAmount,
    payload,
  );
  return unwrapResponse<InsertPolicyFeesAmountResponse>(res);
}

/** Data source 45 - existing calculate quotation. */
export async function calculateRenewalQuotation(
  payload: CalculateQuotationRequest,
): Promise<CalculateQuotationResponse> {
  const res = await InvokeDataSource(
    DataSourcesIds.CALCULATEQUOTATION,
    payload,
  );
  return unwrapResponse<CalculateQuotationResponse>(res);
}

/** Data source 91 - existing load quotation. */
export async function loadRenewalQuotation(
  payload: LoadQuotationRequest,
): Promise<LoadQuotationResponse> {
  const res = await InvokeDataSource(DataSourcesIds.LOADQUOTATION, payload);
  return unwrapResponse<LoadQuotationResponse>(res);
}

/** Data source 95 - adds a discount (e.g. an applied coupon) to the quotation. */
export async function insertDocumentDiscount(payload: {
  DiscountPercentage: number | null;
  DiscountAmount: number | null;
  DiscountTypeID: string;
  DocumentId: string;
}): Promise<{ Status?: RenewalApiStatus }> {
  const res = await InvokeDataSource(
    DataSourcesIds.InsertDocumentDiscount,
    payload,
  );
  return unwrapResponse<{ Status?: RenewalApiStatus }>(res);
}

/**
 * The cart needs a shipping address before the payment widget will accept it,
 * so the same fixed pickup payload used by the travel and medical journeys is
 * posted right after the renewal is added to the cart.
 */
export async function ensureShippingAddress(): Promise<unknown> {
  return shippingOrder({
    ShippingAddresssId: 0,
    billingAddressId: 0,
    NewAddressForm: {
      ContactName: '',
      Phone: '',
      Latitude: null,
      Longitude: null,
      AddressLine1: '',
      AddressLine2: '',
      StateOrProvinceId: null,
      DistrictId: null,
      ZipCode: null,
      email: '',
    },
    UseShippingAddressAsBillingAddress: true,
    NewBillingAddressForm: {},
    cartTypes: 1,
    isPickuped: true,
    warehouseId: 9,
    AdditionalInfo: [],
  });
}
