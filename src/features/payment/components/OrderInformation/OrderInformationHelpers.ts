/**
 * Parses order additionalDetails (JSON string) and nested quotationResponse to get quotation object.
 * Used for SegmentCode (pending) and Policy ID (success).
 */
export function getQuotationFromOrder(orderDetails: any): Record<string, any> | null {
  try {
    const raw = orderDetails?.additionalDetails;
    if (raw == null) return null;
    const additional =
      typeof raw === 'string' ? JSON.parse(raw) : raw;
    const quotationRaw = additional?.quotationResponse;
    if (quotationRaw == null) return null;
    const quotation =
      typeof quotationRaw === 'string' ? JSON.parse(quotationRaw) : quotationRaw;
    return quotation ?? null;
  } catch {
    return null;
  }
}

export function getSegmentCode(orderDetails: any): string | null {
  const quotation = getQuotationFromOrder(orderDetails);
  const code = quotation?.SegmentCode;
  return code != null && String(code).trim() !== '' ? String(code) : null;
}

/**
 * Policy ID for success state: InwardPolicyNo (issued policy) or DocumentNo as fallback.
 */
export function getPolicyId(orderDetails: any): string | null {
  const quotation = getQuotationFromOrder(orderDetails);
  if (!quotation) return null;
  const inward = quotation?.InwardPolicyNo;
  if (inward != null && String(inward).trim() !== '') return String(inward);
  const docNo = quotation?.DocumentNo;
  if (docNo != null && String(docNo).trim() !== '') return String(docNo);
  return null;
}
