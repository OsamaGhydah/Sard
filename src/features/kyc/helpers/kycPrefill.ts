// Builds the KYC form defaults: passport OCR first, then the cart (JIF data).
// CRM is never used to prefill; a field with no value stays empty.

// Sources pad empty values with spaces.
const clean = (value: any): string => {
  if (value === undefined || value === null) return '';
  return String(value).trim();
};

const isoDate = (yyyy: string, mm: string, dd: string) =>
  `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}T00:00:00`;

// OCR returns DD/MM/YYYY; the date control expects ISO.
const ocrDate = (value: any): string => {
  const match = clean(value).match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  return match ? isoDate(match[3], match[2], match[1]) : '';
};

const firstOf = (...values: any[]) =>
  values.map(clean).find(Boolean) ?? '';

export const extractPassportOcr = (res: any) =>
  res?.content?.content?.data ?? res?.content?.data ?? res?.data ?? {};

export const buildKycPrefill = (cart: any, ocr: any = {}) => ({
  PASSPORT: firstOf(ocr.passport_no, ocr.passport_number, ocr.document_number),
  PASSPORT_EXPIRY_DATE: ocrDate(ocr.expiry_date),
  ACCOUNT_NAME: firstOf(
    ocr.name_en,
    [ocr.given_names, ocr.surname].filter(Boolean).join(' '),
    ocr.full_name_en,
  ),
  ACCOUNT_NAME2: firstOf(ocr.name_ar, ocr.full_name_ar, cart?.owneR_NAME),
  BIRTH_DATE: ocrDate(ocr.date_of_birth),
  PLACE_OF_BIRTH: firstOf(ocr.place_of_birth),
  NATIONALITY: firstOf(ocr.nationality),
  NATIONAL_ID: firstOf(ocr.national_no, cart?.nationaL_ID),
  MOBILE_NUMBER: firstOf(cart?.owneR_PHONE_NUMBER),
});
