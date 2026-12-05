export interface ISOA {
  amounT_LC: number;
  amount: number;
  balance: number;
  cR_AMOUNT: number;
  closE_BALANCE: number;
  customeR_ID: number;
  customeR_NAME: string;
  customeR_SEGMENT_CODE: string;
  dR_AMOUNT: number;
  dR_CR: number | null;
  duE_AMOUNT: number;
  duE_AMOUNT_FC: number;
  iS_INVOICE_TRANSACTION: 0 | 1;
  journaL_DATE: string; // ISO date string
  journaL_NO: string | null;
  notes: string | null;
  opeN_BALANCE: number;
  transactioN_ID: number;
  transactioN_SOURCE: string | null;
  transactioN_TYPE: string; // e.g. "OB"
}
