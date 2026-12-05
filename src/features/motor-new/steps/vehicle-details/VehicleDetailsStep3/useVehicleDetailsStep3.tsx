import { ControlsFields } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';

import { useRef, useMemo, useEffect, useState } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { createStyles } from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep3/VehicleDetailsStep3.styles';
import { Colors } from '@/shared/theme/colors';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {
  UseTripDetailsArgs,
  UseTripDetailsReturn,
} from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep3/VehicleDetailsStep3.types';
import useRTLDirection from '@/shared/hooks/useRTL';
import { openSnackBar } from '@/shared/utils/helpers';
import { GetAllLookupValuesByLookupId } from '@/shared/api/lookups.api';
import { arCultureId, CultureId, productCode } from '@/shared/config/env';
import { GetPolicyApi } from '@/features/motor-new/api/jif.api';
import {
  insertquotationwrapper,
  VehicleAssessment,
} from '@/features/motor-new/api/motor.api';
import { addToCartSingleProductApi, deactivateAllCartsApi } from '@/shared/api/cart.api';
import { devLog } from '@/shared/utils/logger';

/** LookupAPI ids used by Edit Specifications dropdowns */
const LookupIds = {
  VehCL: 9, // فئة المركبة — Body
  UsTy: 10, // صفة الاستعمال — Usage
  VehTY: 11, // نوع المركبة — Type
  DesVeh: 12, // صنف المركبة — Make
  ColVeh: 13, // لون المركبة — Color
} as const;

const mapLookupItems = (list: any[]) => {
  return (Array.isArray(list) ? list : []).map((item: any) => {
    const arabic =
      item?.name2 ?? item?.Name2 ?? item?.nameAr ?? item?.NameAr ?? '';
    const english =
      item?.name ?? item?.Name ?? item?.value ?? item?.Value ?? '';
    const label = String(
      CultureId === arCultureId ? arabic || english : english || arabic,
    ).trim();
    const code = String(
      item?.code ?? item?.Code ?? item?.id ?? item?.Id ?? '',
    ).trim();

    return {
      key: label || code,
      value: label || code,
      code,
      id: item?.id ?? item?.Id,
    };
  });
};

// Lookup lists are static, so each one is fetched once per app session (per
// language). The promise is cached so concurrent callers share one request;
// failed or empty results are dropped so the next call retries.
const lookupCache = new Map<string, Promise<ReturnType<typeof mapLookupItems>>>();

const fetchLookupOptions = (lookupId: number) => {
  const cacheKey = `${lookupId}-${CultureId}`;
  const cached = lookupCache.get(cacheKey);
  if (cached) return cached;

  const request = Promise.resolve(GetAllLookupValuesByLookupId(lookupId))
    .then((list: any) => {
      const items = mapLookupItems(list);
      if (!items.length) lookupCache.delete(cacheKey);
      return items;
    })
    .catch((error: unknown) => {
      devLog(error, `LookupAPI ${lookupId} error`);
      lookupCache.delete(cacheKey);
      return [];
    });

  lookupCache.set(cacheKey, request);
  return request;
};

const pickFirst = (source: Record<string, any>, keys: string[]) => {
  for (const key of keys) {
    const value = source?.[key];
    if (
      value != null &&
      String(value).trim() !== '' &&
      String(value) !== 'null'
    ) {
      return value;
    }
  }
  return undefined;
};

const toFiniteNumber = (value: unknown, fallback = 0): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const pad2 = (n: number) => String(n).padStart(2, '0');

const formatApiDateTime = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;

const withTime = (
  date: Date,
  hours: number,
  minutes: number,
  seconds: number,
) => {
  const next = new Date(date);
  next.setHours(hours, minutes, seconds, 0);
  return next;
};

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const unwrapRecord = (value: any): Record<string, any> => {
  if (value == null) return {};
  if (Array.isArray(value)) return unwrapRecord(value[0]);
  if (typeof value !== 'object') return {};

  const nested = value.Data ?? value.data ?? value.Result ?? value.result;
  if (nested && nested !== value) {
    const inner = unwrapRecord(nested);
    if (Object.keys(inner).length) return inner;
  }

  return value as Record<string, any>;
};

const buildInsertQuotationWrapperPayload = ({
  data,
  policyResponse,
  sumInsured,
  insuredName,
  vehicleTypeText,
  vehicleMakeText,
  vehicleBodyText,
  vehicleColorText,
  vehicleUsageText,
  seatsNo,
  engineSize,
  fuelType,
  effectiveDate,
  expiryDate,
}: {
  data: Record<string, any>;
  policyResponse: any;
  sumInsured: number;
  insuredName: string;
  vehicleTypeText: string;
  vehicleMakeText: string;
  vehicleBodyText: string;
  vehicleColorText: string;
  vehicleUsageText: string;
  seatsNo: number;
  engineSize: number;
  fuelType: string;
  effectiveDate: Date;
  expiryDate: Date;
}) => {
  const now = new Date();
  const issueDate = formatApiDateTime(now);
  const effectiveDateApi = formatApiDateTime(withTime(effectiveDate, 0, 0, 0));
  const expiryDateApi = formatApiDateTime(withTime(expiryDate, 23, 59, 0));
  const quotationExpiryDate = formatApiDateTime(addDays(now, 90));

  const plateNum = String(pickFirst(data, ['platE_NUM', 'PLATE_NUM']) ?? '');
  const plateDist = pickFirst(data, ['platE_DIST', 'PLATE_DIST']);
  const chassisNo = String(pickFirst(data, ['chasE_NUM', 'CHASE_NUM']) ?? '');
  const engineNo = String(
    pickFirst(data, ['enginE_NUMBER', 'ENGINE_NUMBER']) ?? '',
  );
  const makeText = String(
    pickFirst(data, ['categorY_TYPE', 'CATEGORY_TYPE']) ??
      vehicleMakeText ??
      '',
  );
  const bodyText = String(
    pickFirst(data, ['cargO_TYPE', 'CARGO_TYPE']) ?? vehicleBodyText ?? '',
  );
  const usageText = String(
    pickFirst(data, ['registratioN_TYPE', 'REGISTRATION_TYPE']) ??
      vehicleUsageText ??
      '',
  );
  const typeText = String(
    pickFirst(data, ['vehiclE_TYPE', 'VEHICLE_TYPE']) ?? vehicleTypeText ?? '',
  );
  const productionYear = toFiniteNumber(
    pickFirst(data, ['manufacturinG_YEAR', 'MANUFACTURING_YEAR']),
    0,
  );
  const requestId = String(pickFirst(data, ['requesT_ID', 'REQUEST_ID']) ?? '');
  const insuredAddress = String(
    pickFirst(data, [
      'addresS',
      'ADDRESS',
      'owneR_ADDRESS',
      'OWNER_ADDRESS',
      'partneR_ADDRESS',
      'InsuredAddress',
    ]) ?? '',
  );

  const policy = unwrapRecord(policyResponse);
  const totalAllPremium = toFiniteNumber(
    pickFirst(policy, [
      'totaL_ALL_PREMIUM',
      'TOTAL_ALL_PREMIUM',
      'TotalAllPremium',
      'totalAllPremium',
    ]),
    0,
  );
  const ownDamagePremium = toFiniteNumber(
    pickFirst(policy, [
      'totaL_OD_PREMIUM',
      'TOTAL_OD_PREMIUM',
      'totaL_COMP_PREMIUM',
      'TOTAL_COMP_PREMIUM',
      'owN_DAMAGE_PREMIUM',
      'OWN_DAMAGE_PREMIUM',
      'comprehensivE_PREMIUM',
      'COMPREHENSIVE_PREMIUM',
    ]),
    0,
  );

  const interestName = `1-${plateNum} -${makeText}-${typeText}- ch-${chassisNo}`;
  const interestName2 = `- ${plateDist ?? ''} - ${makeText}- ch-${chassisNo}`;

  return {
    GeneralQuotation: {
      CurrencyCode: 'JOD',
      IssueDate: issueDate,
      EffectiveDate: effectiveDateApi,
      ExpiryDate: expiryDateApi,
      OurSharePercentage: 100.0,
      ExchangeRate: 1.0,
      Notes: '',
      AccountedFor: 1,
      InsuredName: insuredName,
      InsuredAddress: insuredAddress,
      OpenCoverType: 0,
      CreatedBy: 'ESKAADMIN',
      PaymentCycleID: 1,
      ClassID: 5,
      BusinessType: 1,
      PolicyType: 59,
      BranchID: 2,
      CompanyID: 1,
      FiscalYear: now.getFullYear(),
      QuotationDate: issueDate,
      QuotationExpiryDate: quotationExpiryDate,
      QuotationValidity: 90,
      VoucherDate: issueDate,
      QuotationType: 1,
      CalculationBase: 4,
      AgentType: 1,
      BranchCurrency: 'JOD',
      BranchExrate: 1.0,
    },
    QuotationInterests: [
      {
        InterestName: interestName,
        InterestName2: interestName2,
        InterestType: 301,
        InterestSerial: 1,
        ClassID: 5,
        PolicyType: 59,
        PolicyTypeText: 'Comprehensive',
        CurrencyCode: 'JOD',
        ExchangeRate: 1.0,
        Jurisdiction: 23041,
        SumInsured: sumInsured,
        LicenseNo: '',
        RepairCondition: 24497,
        VehicleType: null,
        VehicleTypeText: makeText,
        ProductionYear: productionYear,
        VehicleModel: null,
        vehicleMakeText: typeText,
        VehicleBody: null,
        VehicleBodyText: bodyText,
        Color: null,
        VehicleColorText: vehicleColorText,
        JIFRequestId: requestId,
        VehicleCategory: null,
        VehicleUsage: null,
        VehicleUsageText: usageText,
        PlateNoNumbers: plateNum,
        PlateCode: toFiniteNumber(plateDist, 0),
        ChassisNo: chassisNo,
        SeatsNo: seatsNo,
        EngineNo: engineNo,
        EngineSize: engineSize,
        Cylender: null,
        ExcessFrom: 1,
        Notes: '',
        Notes2: '',
        EffectiveDate: effectiveDateApi,
        ExpiryDate: expiryDateApi,
        Description: '',
        Description2: null,
        OwnerName: '',
        NoOfCoveredPassengers: seatsNo,
        CreatedBy: 'ESKAADMIN',
        PlateType: 1,
        IntrestFlexFields: [
          {
            FieldValue: fuelType,
            ColumnID: 1568,
          },
        ],
        Quantity: 1,
        Country: 'JO',
        CoveredCountries: [
          {
            Country: 'JO',
            DateFrom: effectiveDateApi,
            DateTo: expiryDateApi,
          },
        ],
        UnitSumInsured: sumInsured,
      },
    ],
    IsGetCoversAutomatically: true,
    InsertAdditionalCover: false,
  };
};

export const useVehicleDetails3 = ({
  props,
  onClose,
}: UseTripDetailsArgs): UseTripDetailsReturn => {
  const formKey = 'VehicleDetailsStep3';

  useEffect(() => {
    props.setStepDesciption?.('');
    // Warm the Edit Specifications dropdowns in the background so the modal
    // opens with its lists ready.
    Object.values(LookupIds).forEach(fetchLookupOptions);
  }, []);

  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(isRTL, Colors), [isRTL, Colors]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRejectedModal, setShowRejectedModal] = useState(false);

  const userInfo = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
    shallowEqual,
  );

  const formRef = useRef<any>(null);

  function displayValue(v: string | number | null | undefined): string {
    if (v === null || v === undefined) return '—';
    const s = String(v).trim();
    if (s === '' || s === 'null') return '—';
    return s;
  }

  function buildPlate(d: Record<string, any>): string {
    const dist = d?.platE_DIST ?? d?.PLATE_DIST;
    const num = d?.platE_NUM ?? d?.PLATE_NUM;
    if (
      dist != null &&
      String(dist) !== '' &&
      num != null &&
      String(num) !== ''
    ) {
      return `${dist}-${num}`;
    }
    return displayValue(num ?? d?.plateNumber);
  }

  function toDate(v: string | number | Date | null | undefined): Date | null {
    if (v == null || v === '') return null;
    if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;

    const raw = String(v).trim();
    if (!raw || raw === 'null') return null;

    // dd/MM/yyyy
    const m = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (m) {
      const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
      return Number.isNaN(d.getTime()) ? null : d;
    }

    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function formatDisplayDate(
    v: string | number | Date | null | undefined,
  ): string {
    const d = v instanceof Date ? v : toDate(v);
    if (!d) return '—';

    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  /** Expiry = Effective + 365 days - 1 day */
  function addPolicyYear(effective: Date): Date {
    const expiry = new Date(effective);
    expiry.setDate(expiry.getDate() + 365 - 1);
    return expiry;
  }

  const data = (props.additionalDetails ?? {}) as Record<string, any>;

  const owner =
    data?.owneR_NAME ??
    data?.NAME_OWNER ??
    data?.OwnerName ??
    data?.InsuredName;
  const color =
    data?.vehiclE_COLOR ?? data?.COLOR_VEHICLE ?? data?.vehicleColor;
  const usage =
    data?.usagE_TYPE ??
    data?.registratioN_TYPE ??
    data?.USAGE_TYPE ??
    data?.REGISTRATION_TYPE ??
    data?.usage;
  const seats = data?.passengerS_COUNT ?? data?.PASSENGERS_COUNT ?? data?.seats;
  const type =
    data?.vehiclE_TYPE ??
    data?.VEHICLE_TYPE ??
    data?.categorY_TYPE ??
    data?.CATEGORY_TYPE ??
    data?.vehicleType;
  const make = data?.vehiclE_CATEGORY ?? data?.VEHICLE_CATEGORY ?? data?.make;
  const body =
    data?.desC_VEH_CLASS ??
    data?.DESC_VEH_CLASS ??
    data?.vehicleClass ??
    data?.body;
  const fuel = data?.fueL_TYPE ?? data?.TYPE_FUEL ?? data?.fuelType;
  const engineCapacity =
    data?.enginE_CAPACITY ?? data?.ENGINE_CAPACITY ?? data?.engineCapacity;

  const [specifications, setSpecifications] = useState<Record<string, any>>(
    () => ({
      owneR_NAME: owner,
      vehiclE_COLOR: color,
      usagE_TYPE: usage,
      passengerS_COUNT: seats,
      enginE_CAPACITY: engineCapacity,
      vehiclE_TYPE: type,
      vehiclE_CATEGORY: make,
      desC_VEH_CLASS: body,
      fueL_TYPE: fuel,
    }),
  );

  const specificationValue = (key: string, fallback: any) =>
    specifications[key] ?? fallback;

  const currentOwner = specificationValue('owneR_NAME', owner);
  const currentColor = specificationValue('vehiclE_COLOR', color);
  const currentUsage = specificationValue('usagE_TYPE', usage);
  const currentSeats = specificationValue('passengerS_COUNT', seats);
  const currentEngineCapacity = specificationValue(
    'enginE_CAPACITY',
    engineCapacity,
  );
  const currentType = specificationValue('vehiclE_TYPE', type);
  const currentMake = specificationValue('vehiclE_CATEGORY', make);
  const currentBody = specificationValue('desC_VEH_CLASS', body);
  const currentFuel = specificationValue('fueL_TYPE', fuel);

  const plate = buildPlate(data);
  const registration = displayValue(
    data?.registratioN_NUMBER ??
      data?.REGISTRATION_NUMBER ??
      data?.registrationNumber,
  );
  const chassis = displayValue(
    data?.chasE_NUM ?? data?.CHASE_NUM ?? data?.chassisNumber,
  );
  const engine = displayValue(
    data?.enginE_NUMBER ?? data?.ENGINE_NUMBER ?? data?.engineNumber,
  );

  // Effective Date defaults to today (or stored EffectiveDate).
  // Expiry Date = Effective Date + 365 - 1.
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const effectiveDateObj = toDate(data?.EffectiveDate) ?? today;
  const expiryDateObj = addPolicyYear(effectiveDateObj);
  const effectiveDate = formatDisplayDate(effectiveDateObj);
  const expiryDate = formatDisplayDate(expiryDateObj);

  useEffect(() => {
    const nextEffective = formatDisplayDate(effectiveDateObj);
    const nextExpiry = formatDisplayDate(expiryDateObj);
    if (
      data?.EffectiveDate === nextEffective &&
      data?.ExpiryDate === nextExpiry
    ) {
      return;
    }
    props.setAdditionalDetails?.({
      ...props.additionalDetails,
      EffectiveDate: nextEffective,
      ExpiryDate: nextExpiry,
    });
  }, []);

  const [sumInsuredText, setSumInsuredText] = useState(() =>
    data?.SumInsured != null ? String(data.SumInsured) : '',
  );
  const [sumInsuredError, setSumInsuredError] = useState('');

  const sanitizeNumericInput = (text: string): string => {
    // Allow digits and a single decimal point only
    let cleaned = text.replace(/[^0-9.]/g, '');
    const firstDot = cleaned.indexOf('.');
    if (firstDot !== -1) {
      cleaned =
        cleaned.slice(0, firstDot + 1) +
        cleaned.slice(firstDot + 1).replace(/\./g, '');
    }
    return cleaned;
  };

  const getSumInsuredError = (text: string): string => {
    const trimmed = text.trim();
    if (!trimmed) return 'Sum Insured is required';

    const n = Number(trimmed);
    if (!Number.isFinite(n) || n <= 0 || !/^\d+(\.\d+)?$/.test(trimmed)) {
      return 'Please enter a valid amount';
    }
    return '';
  };

  const onSumInsuredChange = (text: string) => {
    const cleaned = sanitizeNumericInput(text);
    setSumInsuredText(cleaned);

    const trimmed = cleaned.trim();
    if (!trimmed) {
      // Keep showing required only if error was already visible (e.g. after submit)
      if (sumInsuredError) setSumInsuredError('Sum Insured is required');
    } else {
      setSumInsuredError(getSumInsuredError(cleaned));
    }
  };

  const onSumInsuredBlur = () => {
    setSumInsuredError(getSumInsuredError(sumInsuredText));
  };

  const colorDefault =
    displayValue(currentColor) === '—' ? '' : String(currentColor).trim();
  const usageDefault =
    displayValue(currentUsage) === '—' ? '' : String(currentUsage).trim();
  const typeDefault =
    displayValue(currentType) === '—' ? '' : String(currentType).trim();
  const makeDefault =
    displayValue(currentMake) === '—' ? '' : String(currentMake).trim();
  const bodyDefault =
    displayValue(currentBody) === '—' ? '' : String(currentBody).trim();

  let formControls: ControlsFields[] = [
    {
      controlName: 'owneR_NAME',
      type: 'text',
      defaultValue: currentOwner,
      validationType: 'string',
      validations: [],
      placeHolder: 'Owner',
      label: 'Owner',
    },
    {
      controlName: 'vehiclE_COLOR',
      type: 'select',
      defaultValue: colorDefault,
      validationType: 'string',
      validations: [],
      placeHolder: 'Vehicle Color',
      label: 'Vehicle Color',
      listKey: 'key',
      listValue: 'value',
      listItems: [],
      sourceType: 'api',
      searchable: true,
      searchLabel: 'value',
    },
    {
      controlName: 'usagE_TYPE',
      type: 'select',
      defaultValue: usageDefault,
      validationType: 'string',
      validations: [],
      placeHolder: 'Vehicle Usage',
      label: 'Vehicle Usage',
      listKey: 'key',
      listValue: 'value',
      listItems: [],
      sourceType: 'api',
      searchable: true,
      searchLabel: 'value',
    },
    {
      controlName: 'passengerS_COUNT',
      type: 'text',
      defaultValue: currentSeats,
      validationType: 'string',
      validations: [
        {
          type: 'matches',
          params: [
            // String, not RegExp: form controls are kept in Redux, which must
            // stay serializable; the form builder turns it into a RegExp.
            '^[1-9]\\d*$',
            {
              message: 'Number of Seats must be a positive integer',
              excludeEmptyString: true,
            },
          ],
        },
      ],
      placeHolder: 'Number of Seats',
      label: 'Number of Seats',
      keyboardType: 'numeric',
    },
    {
      controlName: 'enginE_CAPACITY',
      type: 'text',
      defaultValue: currentEngineCapacity,
      validationType: 'string',
      validations: [
        {
          type: 'matches',
          params: [
            '^\\d+(\\.\\d+)?$',
            {
              message: 'Engine Capacity must be a valid number',
              excludeEmptyString: true,
            },
          ],
        },
      ],
      placeHolder: 'Engine Capacity',
      label: 'Engine Capacity',
      keyboardType: 'decimal-pad',
    },
    {
      controlName: 'vehiclE_TYPE',
      type: 'select',
      defaultValue: typeDefault,
      validationType: 'string',
      validations: [],
      placeHolder: 'Vehicle Type',
      label: 'Vehicle Type',
      listKey: 'key',
      listValue: 'value',
      listItems: [],
      sourceType: 'api',
      searchable: true,
      searchLabel: 'value',
    },
    {
      controlName: 'vehiclE_CATEGORY',
      type: 'select',
      defaultValue: makeDefault,
      validationType: 'string',
      validations: [],
      placeHolder: 'Vehicle Make',
      label: 'Vehicle Make',
      listKey: 'key',
      listValue: 'value',
      listItems: [],
      sourceType: 'api',
      searchable: true,
      searchLabel: 'value',
    },
    {
      controlName: 'desC_VEH_CLASS',
      type: 'select',
      defaultValue: bodyDefault,
      validationType: 'string',
      validations: [],
      placeHolder: 'Vehicle Body',
      label: 'Vehicle Body',
      listKey: 'key',
      listValue: 'value',
      listItems: [],
      sourceType: 'api',
      searchable: true,
      searchLabel: 'value',
    },
    {
      controlName: 'fueL_TYPE',
      type: 'text',
      defaultValue: currentFuel,
      validationType: 'string',
      validations: [],
      placeHolder: 'Fuel Type',
      label: 'Fuel Type',
    },
  ];

  const extraFunctions = {
    fetchFunction: {
      vehiclE_COLOR: () => fetchLookupOptions(LookupIds.ColVeh),
      usagE_TYPE: () => fetchLookupOptions(LookupIds.UsTy),
      vehiclE_TYPE: () => fetchLookupOptions(LookupIds.VehTY),
      vehiclE_CATEGORY: () => fetchLookupOptions(LookupIds.DesVeh),
      desC_VEH_CLASS: () => fetchLookupOptions(LookupIds.VehCL),
    },
  };

  const onFormSubmit = async (value: any, isValid: boolean) => {
    if (!isValid) return;

    setSpecifications(previous => ({
      ...previous,
      owneR_NAME: value?.owneR_NAME,
      vehiclE_COLOR: value?.vehiclE_COLOR,
      usagE_TYPE: value?.usagE_TYPE,
      passengerS_COUNT: value?.passengerS_COUNT,
      enginE_CAPACITY: value?.enginE_CAPACITY,
      vehiclE_TYPE: value?.vehiclE_TYPE,
      vehiclE_CATEGORY: value?.vehiclE_CATEGORY,
      desC_VEH_CLASS: value?.desC_VEH_CLASS,
      fueL_TYPE: value?.fueL_TYPE,
    }));

    setShowEditModal(false);
    onClose?.();
  };

  const onSubmit = async () => {
    const error = getSumInsuredError(sumInsuredText);
    if (error) {
      setSumInsuredError(error);
      return;
    }

    props.setIsLoading(true);
    try {
      const enteredVehicle = props.userData ?? {};
      const plateNumber =
        enteredVehicle?.PLATE_NUM ?? data?.platE_NUM ?? data?.PLATE_NUM ?? '';
      const plateDistrict =
        enteredVehicle?.PLATE_DIST ??
        data?.platE_DIST ??
        data?.PLATE_DIST ??
        '';
      const registrationNumber =
        enteredVehicle?.REGISTRATION_NUMBER ??
        data?.registratioN_NUMBER ??
        data?.REGISTRATION_NUMBER ??
        '';
      const chassisNumber =
        enteredVehicle?.CHASE_NUM ?? data?.chasE_NUM ?? data?.CHASE_NUM ?? '';
      const usePlateDetails = Boolean(plateNumber || registrationNumber);

      const payload = {
        ...data,
        owneR_NAME: currentOwner,
        vehiclE_COLOR: currentColor,
        usagE_TYPE: currentUsage,
        passengerS_COUNT: currentSeats,
        enginE_CAPACITY: currentEngineCapacity,
        vehiclE_TYPE: currentType,
        categorY_TYPE: currentType,
        vehiclE_CATEGORY: currentMake,
        desC_VEH_CLASS: currentBody,
        fueL_TYPE: currentFuel,
        SumInsured: Number(sumInsuredText),
        PLATE_NUM: usePlateDetails ? plateNumber : '',
        PLATE_DIST: usePlateDetails ? plateDistrict : '',
        CHASE_NUM: usePlateDetails ? '' : chassisNumber,
        REGISTRATION_NUMBER: usePlateDetails ? registrationNumber : '',
        TENDER_FLAG: data?.TENDER_FLAG ?? '',
        PERIOD_ID: String(data?.PERIOD_ID ?? data?.periodId ?? '8'),
        REQUEST_ID: data.requesT_ID,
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
          data?.MANUAL_INSURED_NAME ?? currentOwner ?? userInfo?.fullName ?? '',
        STAFF_NAME:
          data?.STAFF_NAME ?? userInfo?.username ?? userInfo?.fullName ?? '',
        USER_ID: '',
        PASSWORD: '',
      };

      const policyResponse = await GetPolicyApi(payload);
      props.setAdditionalDetails?.((prev: any) => ({
        ...prev,
        ...(policyResponse &&
        typeof policyResponse === 'object' &&
        !Array.isArray(policyResponse)
          ? policyResponse
          : {}),
        policyResponse,
        // keep the value the user typed on this step, not whatever the API echoes back
        SumInsured: Number(sumInsuredText),
      }));

      const VehicleAssessmentsPayload = {
        AssesmentType: 2,
        // accidents may not be returned by GetPolicy yet — treat missing as no accidents
        NoOfClaims: Array.isArray((policyResponse as any)?.accidents)
          ? (policyResponse as any).accidents.length
          : 0,
      };

      const VehicleAssessments = await VehicleAssessment(
        VehicleAssessmentsPayload,
      );
      const assessmentResult =
        (VehicleAssessments as any)?.content?.ResultName ??
        (VehicleAssessments as any)?.ResultName;
      if (String(assessmentResult ?? '').toLowerCase() === 'rejected') {
        setShowRejectedModal(true);
        return;
      }

      const insertQuotationPayload = buildInsertQuotationWrapperPayload({
        data,
        policyResponse,
        sumInsured: Number(sumInsuredText),
        insuredName: String(currentOwner || userInfo?.fullName || ''),
        vehicleTypeText: String(currentType ?? ''),
        vehicleMakeText: String(currentMake ?? ''),
        vehicleBodyText: String(currentBody ?? ''),
        vehicleColorText: String(currentColor ?? ''),
        vehicleUsageText: String(currentUsage ?? ''),
        seatsNo: toFiniteNumber(currentSeats, 0),
        engineSize: toFiniteNumber(currentEngineCapacity, 0),
        fuelType: String(currentFuel ?? ''),
        effectiveDate: effectiveDateObj,
        expiryDate: expiryDateObj,
      });

      const insertquotationwrappers = await insertquotationwrapper(
        insertQuotationPayload,
      );

      const additionalInfo = {
        ...(props.additionalDetails || {}),
        ...payload,
        policyResponse,
        quotationResponse: insertquotationwrappers,
        ...(insertquotationwrappers &&
        typeof insertquotationwrappers === 'object' &&
        !Array.isArray(insertquotationwrappers)
          ? insertquotationwrappers
          : {}),
        SumInsured: Number(sumInsuredText),
        phone: data.owneR_PHONE_NUMBER ?? '0791056419',
        personalDetails: {
          phone: data.owneR_PHONE_NUMBER ?? '0791056419',
        },
        contactInfo: {
          phone: data.owneR_PHONE_NUMBER ?? '0791056419',
        },
        productCode: productCode.motor,
      };

      if (props.ProductId == null) {
        openSnackBar('Missing product configuration', false, true);
        return;
      }

      await deactivateAllCartsApi();
      const addRes = await addToCartSingleProductApi({
        additionalDetails: JSON.stringify(additionalInfo),
        ReferenceId:
          additionalInfo.quotationResponse.GeneralQuotation.SegmentCode,
        CartType: 1,
        ProductId: props.ProductId,
        // Cart convention (as in renewal): quantity = NetPremium * 1000.
        Quantity:
          Number(additionalInfo.quotationResponse.GeneralQuotation.NetPremium) *
            1000 || 1,
      });

      if (!addRes) {
        openSnackBar('Could not create cart for this quote', false, true);
        return;
      }

      props.setAdditionalDetails?.((prev: any) => ({
        ...prev,
        ...additionalInfo,
        cartId: addRes,
      }));
      props.continueFunc();
    } catch (err) {
      devLog(err, 'GetPolicyApi error');
      openSnackBar('Something went wrong!', false, true);
    } finally {
      props.setIsLoading(false);
    }
  };

  return {
    onSubmit,
    formKey,
    formControls,
    formRef,
    onFormSubmit,
    extraFunctions,
    styles,
    isRTL,
    showEditModal,
    setShowEditModal,
    showRejectedModal,
    setShowRejectedModal,
    displayValue,
    buildPlate,
    // sections from data props
    plate,
    registration,
    chassis,
    engine,
    owner: displayValue(currentOwner),
    color: displayValue(currentColor),
    usage: displayValue(currentUsage),
    seats: displayValue(currentSeats),
    type: displayValue(currentType),
    make: displayValue(currentMake),
    body: displayValue(currentBody),
    fuel: displayValue(currentFuel),
    expiryDate,
    effectiveDate,
    sumInsuredText,
    onSumInsuredChange,
    onSumInsuredBlur,
    sumInsuredError,
  };
};
