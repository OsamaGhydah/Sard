import { VehicleAssessment } from '@/features/motor-new';
import { InvokeDataSource } from '@/shared/store/actions/IntegrationActions';
import { DataSourcesIds } from '@/shared/config/env';
import { RenewalApiStatus } from '@/features/motor-common';
import { unwrapResponse } from '@/features/motor-common';

/** Interest (vehicle) row of the renewal quotation, data source 96. */
export interface RenewalGeneralInterest {
  ChassisNo?: string | null;
  /** Vehicle registration number. */
  LicenseNo?: string | null;
  /** "<plate code>-<plate number>", e.g. "36-31601". */
  PlateNoNumbers?: string | null;
  PlateCode?: string | number | null;
  SumInsured?: number | null;
  [key: string]: unknown;
}

export interface LoadQuotationInterestResponse {
  GeneralInterest?: RenewalGeneralInterest | null;
  Status?: RenewalApiStatus | null;
}

/** Data source 96 - LoadQuotationInterest. */
export async function loadQuotationInterest(payload: {
  DocumentID: number;
  SubjectSerial: number;
}): Promise<LoadQuotationInterestResponse> {
  const res = await InvokeDataSource(
    DataSourcesIds.LoadQuotationInterest,
    payload,
  );
  return unwrapResponse<LoadQuotationInterestResponse>(res);
}

/**
 * JIF requests for the new renewal journey. These mirror the new-motor
 * journey's GetVehicle / GetPolicy / assessment requests (VehicleDetailsStep2
 * and VehicleDetailsStep3) but are kept separate so that journey is untouched.
 */

export type RenewalEnteredVehicle = {
  REGISTRATION_NUMBER: string;
  PLATE_NUM: string;
  CHASE_NUM: string;
  PLATE_DIST: string;
};

/** JIF GetVehicle request (same shape as VehicleDetailsStep2). */
export const buildGetVehicleRequest = (enteredVehicle: RenewalEnteredVehicle) => ({
  ...enteredVehicle,
  ESTABLISHMENT_NATIONAL_ID: '',
  TENDER_FLAG: '',
  USER_ID: '',
  PASSWORD: '',
  TENDER_NUMBER: null,
  FIRST_NAME: '',
  FATHER_NAME: '',
  GRFATHER_NAME: '',
  FAMILY_NAME: '',
  OWNER_NATIONAL_ID: '',
  ESTABLISHMENT_NAME: '',
});

/** Vehicle specifications from GetVehicle, read through the same keys as VehicleDetailsStep3. */
export const readVehicleSpecifications = (data: Record<string, any>) => ({
  owneR_NAME:
    data?.owneR_NAME ?? data?.NAME_OWNER ?? data?.OwnerName ?? data?.InsuredName,
  vehiclE_COLOR:
    data?.vehiclE_COLOR ?? data?.COLOR_VEHICLE ?? data?.vehicleColor,
  usagE_TYPE:
    data?.usagE_TYPE ??
    data?.registratioN_TYPE ??
    data?.USAGE_TYPE ??
    data?.REGISTRATION_TYPE ??
    data?.usage,
  passengerS_COUNT:
    data?.passengerS_COUNT ?? data?.PASSENGERS_COUNT ?? data?.seats,
  enginE_CAPACITY:
    data?.enginE_CAPACITY ?? data?.ENGINE_CAPACITY ?? data?.engineCapacity,
  vehiclE_TYPE:
    data?.vehiclE_TYPE ??
    data?.VEHICLE_TYPE ??
    data?.categorY_TYPE ??
    data?.CATEGORY_TYPE ??
    data?.vehicleType,
  vehiclE_CATEGORY:
    data?.vehiclE_CATEGORY ?? data?.VEHICLE_CATEGORY ?? data?.make,
  desC_VEH_CLASS:
    data?.desC_VEH_CLASS ??
    data?.DESC_VEH_CLASS ??
    data?.vehicleClass ??
    data?.body,
  fueL_TYPE: data?.fueL_TYPE ?? data?.TYPE_FUEL ?? data?.fuelType,
});

/** JIF GetPolicy request (same fields as VehicleDetailsStep3's View Price). */
export const buildGetPolicyPayload = ({
  data,
  enteredVehicle,
  sumInsured,
  userInfo,
}: {
  data: Record<string, any>;
  enteredVehicle: RenewalEnteredVehicle;
  sumInsured: number;
  userInfo: any;
}) => {
  const specs = readVehicleSpecifications(data);
  const plateNumber = enteredVehicle.PLATE_NUM ?? data?.platE_NUM ?? data?.PLATE_NUM ?? '';
  const plateDistrict = enteredVehicle.PLATE_DIST ?? data?.platE_DIST ?? data?.PLATE_DIST ?? '';
  const registrationNumber =
    enteredVehicle.REGISTRATION_NUMBER ??
    data?.registratioN_NUMBER ??
    data?.REGISTRATION_NUMBER ??
    '';
  const chassisNumber = enteredVehicle.CHASE_NUM ?? data?.chasE_NUM ?? data?.CHASE_NUM ?? '';
  const usePlateDetails = Boolean(plateNumber || registrationNumber);

  return {
    ...data,
    ...specs,
    categorY_TYPE: specs.vehiclE_TYPE,
    SumInsured: sumInsured,
    PLATE_NUM: usePlateDetails ? plateNumber : '',
    PLATE_DIST: usePlateDetails ? plateDistrict : '',
    CHASE_NUM: usePlateDetails ? '' : chassisNumber,
    REGISTRATION_NUMBER: usePlateDetails ? registrationNumber : '',
    TENDER_FLAG: data?.TENDER_FLAG ?? '',
    PERIOD_ID: String(data?.PERIOD_ID ?? data?.periodId ?? '8'),
    REQUEST_ID: data?.requesT_ID,
    TAX_EXEMPTION_FLAG: String(data?.TAX_EXEMPTION_FLAG ?? false),
    STAMP_EXEMPTION_FLAG: String(data?.STAMP_EXEMPTION_FLAG ?? false),
    TAX_EXEMPTION_BOOK: data?.TAX_EXEMPTION_BOOK ?? '',
    TAX_EXEMPTION_SOURCE: data?.TAX_EXEMPTION_SOURCE ?? 1,
    APPLICATION_FLAG: String(data?.APPLICATION_FLAG ?? false),
    BUS_COMPLEX_FLAG: String(data?.BUS_COMPLEX_FLAG ?? false),
    MOBILE_NUMBER: data?.MOBILE_NUMBER ?? userInfo?.mobilephone ?? '',
    ISSUE_FROM_DATE_FLAG: data?.ISSUE_FROM_DATE_FLAG ?? true,
    MANUAL_INSURANCE_START_DATE: data?.MANUAL_INSURANCE_START_DATE ?? '',
    VEHICLE_USAGE_TYPE: data?.VEHICLE_USAGE_TYPE ?? 0,
    VEHICLE_CARGO_TYPE: data?.VEHICLE_CARGO_TYPE ?? 0,
    MANUAL_INSURED_NAME:
      data?.MANUAL_INSURED_NAME ?? specs.owneR_NAME ?? userInfo?.fullName ?? '',
    STAFF_NAME:
      data?.STAFF_NAME ?? userInfo?.username ?? userInfo?.fullName ?? '',
    USER_ID: '',
    PASSWORD: '',
  };
};

/**
 * Vehicle assessment (data source 80), same request as the new-motor journey:
 * NoOfClaims is the GetPolicy accidents count, a missing array counts as 0.
 */
export const checkVehicleAssessment = async (policyResponse: any) => {
  const noOfClaims = Array.isArray(policyResponse?.accidents)
    ? policyResponse.accidents.length
    : 0;
  const response: any = await VehicleAssessment({
    AssesmentType: 2,
    NoOfClaims: noOfClaims,
  });
  const result = response?.content?.ResultName ?? response?.ResultName;
  return {
    noOfClaims,
    response,
    rejected: String(result ?? '').toLowerCase() === 'rejected',
  };
};
