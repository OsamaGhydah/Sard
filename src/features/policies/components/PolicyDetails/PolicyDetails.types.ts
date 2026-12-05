export interface FieldItem {
  label: string;
  path: string; // path in detailsObj, e.g., 'orderItems[0].additionalDetails.personalInfo.fullName'
  type?: 'date' | 'string'; // optional
  template?: string; // template string with ${path} placeholders
  suffix?: string;
}

export interface Props {
  detailsObj: any;
  fields: FieldItem[];
}

export interface UsePolicyDetailsArgs {
  detailsObj: any;
  fields: any;
}

export interface UsePolicyDetailsReturn {
  detailsList: any;
}
