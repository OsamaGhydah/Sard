import { RowControlsFields } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';
import {
  UseTripDetailsArgs,
  UseTripDetailsReturn,
} from '@/features/kyc/steps/id-card-details/IDCardDetailsStep2/IDCardDetailsStep2.types';
import { useRef, useMemo, useEffect } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { createStyles } from '@/features/kyc/steps/id-card-details/IDCardDetailsStep2/IDCardDetailsStep2.styles';
import { Colors } from '@/shared/theme/colors';
import { arCultureId, CultureId } from '@/shared/config/env';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import YesNoSelector from '@/shared/components/YesNoSelector/YesNoSelector';
import ConsentCheckbox from '@/shared/components/ConsentCheckbox/ConsentCheckbox';
import PoliticalPersonDetails from '@/features/kyc/steps/id-card-details/IDCardDetailsStep2/components/PoliticalPersonDetails/PoliticalPersonDetails';
import { openSnackBar } from '@/shared/utils/helpers';
import {
  GetAllAreas,
  GetNationalities,
  getLead,
  insertLead,
} from '@/features/kyc/api/kyc.api';
import { devLog } from '@/shared/utils/logger';

const parseLeadResponse = (response: any) => {
  let data = response?.Data ?? response?.data ?? response?.content ?? {};

  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      return {};
    }
  }

  return Array.isArray(data) ? (data[0] ?? {}) : (data ?? {});
};

const formatLeadDate = (value: any) => {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  // CRM expects DD/MM/YYYY (same as registration's normalizeDate).
  return `${day}/${month}/${date.getFullYear()}`;
};

// getLead returns dates as M/D/YYYY h:mm:ss AM ("6/7/1996 12:00:00 AM"); CRM
// can't read that back, so untouched lead dates are resent as DD/MM/YYYY.
const crmDateToLead = (value: any) => {
  const match = String(value ?? '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s/);
  if (!match) return value;
  const [, month, day, year] = match;
  return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
};

const hasApiError = (response: any) =>
  response?.IsError === true || response?.isError === true;

const CONSENT_FIELDS = ['checkBox1', 'checkBox'];

const hasValue = (value: any) =>
  value !== undefined &&
  value !== null &&
  (typeof value !== 'string' || value.trim() !== '');

export const useIDCardDetails2 = ({
  props,
}: UseTripDetailsArgs): UseTripDetailsReturn => {
  const formKey = 'IDCardDetailsStep2';
  useEffect(() => {
    props.setStepDesciption?.(
      'Confirm all information extracted matches your passport. Incorrect information may cause conflict.',
    );
  }, []);

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const fieldState = useSelector(
    (state: SystemReducerStatesType) => state.FormBuilder[formKey]?.fields,
    shallowEqual,
  );

  const formRef = useRef<any>(null);

  // Starting values: what the user already submitted on this form (kept in
  // additionalDetails.kycFormData, so Back restores it) over the prefill.
  const savedValues = {
    ...props.userData,
    ...props.additionalDetails?.kycFormData,
  };

  let formControls: RowControlsFields[] = [
    {
      id: 0,
      showName: true,
      collapsableRow: true,
      key: 'idDocument',
      name: 'ID Document',
      formControls: [
        {
          controlName: 'PASSPORT',
          type: 'text',
          defaultValue:
            savedValues?.PASSPORT ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Passport Number is Required'] },
          ],
          placeHolder: 'Passport Number',
          label: 'Passport Number',
        },
        {
          controlName: 'PASSPORT_EXPIRY_DATE',
          type: 'date',
          defaultValue:
            savedValues?.PASSPORT_EXPIRY_DATE ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Expiration Date is Required'] },
          ],
          placeHolder: 'Expiration Date',
          label: 'Expiration Date',
        },
      ],
    },

    {
      id: 1,
      showName: true,
      collapsableRow: true,
      key: 'personalInfo',
      name: 'Personal Info',
      formControls: [
        {
          controlName: 'ACCOUNT_NAME2',
          type: 'text',
          defaultValue:
            savedValues?.ACCOUNT_NAME2 ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Full Name is Required'] },
          ],
          placeHolder: 'Full Name (Arabic)',
          label: 'Full Name (Arabic)',
        },
        {
          controlName: 'ACCOUNT_NAME',
          type: 'text',
          defaultValue:
            savedValues?.ACCOUNT_NAME ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Full Name is Required'] },
          ],
          placeHolder: 'Full Name (English)',
          label: 'Full Name (English)',
        },
        {
          controlName: 'BIRTH_DATE',
          type: 'date',
          defaultValue:
            savedValues?.BIRTH_DATE ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Date of Birth is Required'] },
          ],
          placeHolder: 'Date of Birth',
          label: 'Date of Birth',
        },
        {
          controlName: 'PLACE_OF_BIRTH',
          type: 'text',
          defaultValue:
            savedValues?.PLACE_OF_BIRTH ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Place of Birth is Required'] },
          ],
          placeHolder: 'Place of Birth',
          label: 'Place of Birth',
        },
        {
          controlName: 'NATIONALITY',
          type: 'select',
          defaultValue:
            savedValues?.NATIONALITY ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Nationality is Required'] },
          ],
          placeHolder: 'Nationality',
          label: 'Nationality',
          listKey: 'key',
          listValue: 'value',
          listItems: [],
          sourceType: 'api',
          searchable: true,
          searchLabel: 'value',
        },
        {
          controlName: 'NATIONAL_ID',
          type: 'text',
          defaultValue:
            savedValues?.NATIONAL_ID ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['National ID is Required'] },
          ],
          placeHolder: 'National ID',
          label: 'National ID',
        },
      ],
    },

    {
      id: 2,
      showName: true,
      collapsableRow: true,
      key: 'contactInformation',
      name: 'Contact Information',
      formControls: [
        {
          controlName: 'EMAIL',
          type: 'text',
          defaultValue: savedValues?.EMAIL ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Email is Required'] },
            { type: 'email', params: ['Invalid Email'] },
          ],
          placeHolder: 'Email',
          label: 'Email',
        },
        {
          controlName: 'MOBILE_NUMBER',
          type: 'text',
          defaultValue:
            savedValues?.MOBILE_NUMBER ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Mobile Number is Required'] },
          ],
          placeHolder: 'Mobile Number',
          label: 'Mobile Number',
        },

        {
          controlName: 'ContactPerson',
          type: 'text',
          defaultValue:
            savedValues?.ContactPerson ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Beneficiary is Required'] },
          ],
          placeHolder: 'Beneficiary',
          label: 'Beneficiary',
        },
      ],
    },

    {
      id: 3,
      showName: true,
      collapsableRow: true,
      key: 'addressInformation',
      name: 'Address Information',
      formControls: [
        {
          controlName: 'COUNTRY',
          type: 'select',
          defaultValue: savedValues?.COUNTRY ?? '',
          validationType: 'string',
          validations: [{ type: 'required', params: ['Country is Required'] }],
          placeHolder: 'Country',
          label: 'Country',
          listKey: 'key',
          listValue: 'value',
          listItems: [],
          sourceType: 'api',
          searchable: true,
          searchLabel: 'value',
        },

        {
          controlName: 'CITY',
          type: 'select',
          defaultValue: savedValues?.CITY ?? '',
          validationType: 'string',
          validations: [{ type: 'required', params: ['City is Required'] }],
          placeHolder: 'City',
          label: 'City',
          listKey: 'key',
          listValue: 'value',
          listItems: [],
          sourceType: 'api',
          searchable: true,
          searchLabel: 'value',
        },

        {
          controlName: 'STREET',
          type: 'text',
          defaultValue: savedValues?.STREET ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Street Name is Required'] },
          ],
          placeHolder: 'Street Name',
          label: 'Street Name',
        },
      ],
    },

    {
      id: 4,
      showName: true,
      collapsableRow: true,
      key: 'disclosure',
      name: 'Disclosure',
      formControls: [
        {
          controlName: 'POLITICAL_PERSON',
          type: 'component',
          defaultValue:
            savedValues?.POLITICAL_PERSON ?? '',
          validationType: 'string',
          validations: [
            { type: 'required', params: ['Political Person is Required'] },
          ],
          placeHolder: 'Political Person',
          label: 'Political Person',
        },
        {
          // Shown and required only when POLITICAL_PERSON is "yes".
          controlName: 'PoliticalPersonName',
          type: 'component',
          defaultValue: savedValues?.PoliticalPersonName ?? '',
          validationType: 'string',
          validations: [],
        },
      ],
    },

    {
      name: 'checkBox',
      id: 5,
      showName: false,
      collapsableRow: false,
      key: 'checkBox',
      formControls: [
        {
          controlName: 'checkBox1',
          type: 'component',
          defaultValue: false,
          validationType: 'string',
          validations: [],
        },

        {
          controlName: 'checkBox',
          type: 'component',
          defaultValue: false,
          validationType: 'string',
          validations: [],
        },
      ],
    },
  ];

  const fetchNationalities = async () => {
    const response: any = await GetNationalities();
    const nameKey = CultureId === arCultureId ? 'NATIONALITY2' : 'NATIONALITY';

    return (response?.content ?? []).map((item: any) => ({
      ...item,
      key:
        item.CODE ??
        item.COUNTRY_CODE ??
        item.NATIONALITY_CODE ??
        item.COUNTRY ??
        item.ID,
      value: item[nameKey],
    }));
  };

  const fetchAreas = async () => {
    const response: any = await GetAllAreas({ CRG_CNT_CODE: 'JO' });
    const nameKey = CultureId === arCultureId ? 'NAME2' : 'NAME';

    return (response?.content ?? []).map((item: any) => ({
      ...item,
      key: item.CODE,
      value: item[nameKey],
    }));
  };

  const extraFunctions = {
    fetchFunction: {
      NATIONALITY: fetchNationalities,
      COUNTRY: fetchNationalities,
      CITY: fetchAreas,
    },
  };

  const extraComponent = {
    POLITICAL_PERSON: {
      component: YesNoSelector,
      props: {
        label:
          'Are you or any of your first-degree relatives having a political, judicial, or military influence?',
        options: [
          { label: 'No', value: 'no' },
          { label: 'Yes', value: 'yes' },
        ],
        Colors: Colors,
        styles: styles,
      },
    },

    PoliticalPersonName: {
      component: PoliticalPersonDetails,
      props: { label: 'Name/ Position' },
    },

    checkBox1: {
      component: ConsentCheckbox,
      props: {
        Colors: Colors,
        styles: styles,
        textParts: [
          {
            text: 'Please make sure that you have read, understood, and agreed to the ',
          },
          {
            text: 'Customer Consent Form for the Collection and Use of Personal Data ',
            isLink: true,
            url: 'https://your-link-here.com/privacy-policy',
          },
          { text: ' and the Privacy Policy to proceed' },
        ],
      },
    },

    checkBox: {
      component: ConsentCheckbox,
      props: {
        Colors: Colors,
        styles: styles,
        textParts: [
          {
            text: 'I consent to the collection and processing of my personal data as described in the Privacy Policy and the attached consent form',
          },
          { text: '.' },
        ],
      },
    },
  };

  const onSubmit = async (value: any, isValed: boolean) => {
    if (!isValed) return;

    if (!hasAcceptedConsents(value)) return;

    if (
      value.POLITICAL_PERSON === 'yes' &&
      !hasValue(value.PoliticalPersonName)
    ) {
      formRef.current?.setFieldTouched('PoliticalPersonName', true, false);
      formRef.current?.setFieldError(
        'PoliticalPersonName',
        'Name/ Position is Required',
      );
      return;
    }

    const findSelectedOption = (fieldName: string, selectedValue: any) =>
      fieldState?.[fieldName]?.listItems?.find(
        (item: any) => String(item.key) === String(selectedValue),
      );

    const nationalityOption = findSelectedOption(
      'NATIONALITY',
      value.NATIONALITY,
    );
    const countryOption = findSelectedOption('COUNTRY', value.COUNTRY);
    const nationalityCode =
      nationalityOption?.CODE ??
      nationalityOption?.COUNTRY_CODE ??
      nationalityOption?.NATIONALITY_CODE ??
      nationalityOption?.COUNTRY ??
      nationalityOption?.CRG_CNT_CODE ??
      value.NATIONALITY;
    const countryCode =
      countryOption?.CODE ??
      countryOption?.COUNTRY_CODE ??
      countryOption?.NATIONALITY_CODE ??
      countryOption?.COUNTRY ??
      countryOption?.CRG_CNT_CODE ??
      value.COUNTRY;
    props.setIsLoading(true);

    try {
      const inquiryResponse: any = await getLead({
        IsInquiryById: false,
        IsInquiry: true,
        LeadObj: {
          NATIONAL_ID: value.NATIONAL_ID,
        },
        ConvertToCustomer: false,
        OpportunityId: 0,
      });

      if (!inquiryResponse || hasApiError(inquiryResponse)) {
        throw new Error(
          inquiryResponse?.ResponseMessage || 'Failed to get lead data',
        );
      }

      // TEMP debug (insertLead 1003 error) - remove once resolved.
      devLog('[KYC-DEBUG] getLead raw response', JSON.stringify(inquiryResponse));

      const existingLead = parseLeadResponse(inquiryResponse);
      devLog('[KYC-DEBUG] getLead parsed lead', JSON.stringify(existingLead));
      Object.keys(existingLead).forEach(key => {
        if (key.endsWith('DATE')) {
          existingLead[key] = crmDateToLead(existingLead[key]);
        }
      });
      // Only the keys the form owns. For an existing lead every other CRM key
      // is sent back unchanged (sending it empty would wipe it in CRM); a new
      // lead gets these fields only. Beneficiary is not sent for now.
      const formLeadValues = {
        PASSPORT: value.PASSPORT,
        PASSPORT_EXPIRY_DATE: hasValue(value.PASSPORT_EXPIRY_DATE)
          ? formatLeadDate(value.PASSPORT_EXPIRY_DATE)
          : value.PASSPORT_EXPIRY_DATE,
        ACCOUNT_NAME2: value.ACCOUNT_NAME2,
        ACCOUNT_NAME: value.ACCOUNT_NAME,
        BIRTH_DATE: hasValue(value.BIRTH_DATE)
          ? formatLeadDate(value.BIRTH_DATE)
          : value.BIRTH_DATE,
        PLACE_OF_BIRTH: value.PLACE_OF_BIRTH,
        NATIONALITY: nationalityCode,
        NATIONAL_ID: value.NATIONAL_ID,
        EMAIL: value.EMAIL,
        MOBILE_NUMBER: value.MOBILE_NUMBER,
        COUNTRY: countryCode,
        CITY: hasValue(value.CITY) ? Number(value.CITY) : null,
        STREET: value.STREET,
        PoliticalPersonName:
          value.POLITICAL_PERSON === 'yes'
            ? value.PoliticalPersonName
            : null,
        POLITICAL_PERSON: hasValue(value.POLITICAL_PERSON)
          ? String(value.POLITICAL_PERSON).toLowerCase() === 'yes' ||
            value.POLITICAL_PERSON === 1 ||
            value.POLITICAL_PERSON === '1'
            ? 1
            : 0
          : value.POLITICAL_PERSON,
        // Full JIF address from the cart; not shown on the form.
        ...(hasValue(props.additionalDetails?.partneR_ADDRESS) && {
          ADDRESS: props.additionalDetails.partneR_ADDRESS,
        }),
      };

      const leadDetails: Record<string, any> = {
        ...existingLead,
        ...formLeadValues,
      };

      Object.keys(leadDetails).forEach(key => {
        if (
          typeof leadDetails[key] === 'string' &&
          !hasValue(leadDetails[key])
        ) {
          leadDetails[key] = null;
        }
      });

      [
        'ACCOUNT_ID',
        'FCS_CST_ID',
        'ACCOUNT_TYPE',
        'PREFIX',
        'GENDER',
        'CITY',
        'MARITAL_STATUS',
        'CRG_COM_ID',
        'IMS_ACCOUNT_ID',
        'CRM_BSE_ID',
        'PER_INFO_JOB_TITLE',
        'NEIGHBORHOOD',
        'SOURCE_OF_WEALTH',
        'POLITICAL_PERSON',
        'FINANCIAL_BLACKLIST',
        'BUS_ADR_CRG_CTY_CODE',
        'ADDITIONAL_CODE',
      ].forEach(key => {
        if (!(key in leadDetails)) return;

        const numericValue = Number(leadDetails[key]);
        leadDetails[key] =
          hasValue(leadDetails[key]) && !Number.isNaN(numericValue)
            ? numericValue
            : null;
      });

      if (hasValue(leadDetails.TYPE_OF_RESIDENCE)) {
        const residenceValue = String(
          leadDetails.TYPE_OF_RESIDENCE,
        ).toLowerCase();
        if (residenceValue === 'true' || residenceValue === 'false') {
          leadDetails.TYPE_OF_RESIDENCE = residenceValue === 'true';
        }
      }

      const nextAdditionalDetails = {
        ...props.additionalDetails,
        kycFormData: value,
        leadInquiryResponse: inquiryResponse,
        getLeadData: existingLead,
        leadDetails,
      };

      props.setAdditionalDetails(nextAdditionalDetails);

      const insertRequest = {
        IsInquiry: false,
        LeadObj: leadDetails,
        ConvertToCustomer: false,
        OpportunityId: 0,
        IsInquiryById: false,
      };
      // TEMP debug (insertLead 1003 error) - remove once resolved.
      devLog('[KYC-DEBUG] insertLead request', JSON.stringify(insertRequest));
      devLog(
        '[KYC-DEBUG] insertLead null fields',
        Object.keys(leadDetails).filter(key => leadDetails[key] == null),
      );
      devLog(
        '[KYC-DEBUG] fields in getLead but not sent',
        Object.keys(existingLead).filter(key => !(key in leadDetails)),
      );

      const insertResponse: any = await insertLead(insertRequest);
      devLog('[KYC-DEBUG] insertLead response', JSON.stringify(insertResponse));

      // TEMP: CRM insert/update currently fails with a server-side 1003 error;
      // don't block the journey on it. Restore the throw once CRM is fixed.
      if (!insertResponse || hasApiError(insertResponse)) {
        devLog(
          '[KYC-DEBUG] insertLead failed, continuing anyway',
          insertResponse?.ResponseMessage,
        );
      }

      props.setAdditionalDetails((previous: any) => ({
        ...previous,
        insertLeadResponse: insertResponse,
      }));
      props.continueFunc();
    } catch (error: any) {
      openSnackBar(error?.message || 'Something went wrong!', false, true);
    } finally {
      props.setIsLoading(false);
    }
  };

  // Both consents must be ticked: the builder's "required" accepts false.
  // Checked before submitting and again in onSubmit, so Continue can never
  // pass with an unticked box.
  const hasAcceptedConsents = (values: any) => {
    const accepted = CONSENT_FIELDS.every(
      key => String(values?.[key]) === 'true',
    );
    if (!accepted) {
      openSnackBar(
        'Please confirm both consent statements to continue.',
        false,
        true,
      );
    }
    return accepted;
  };

  const onFormSubmit = async () => {
    if (!hasAcceptedConsents(formRef.current?.values)) return;
    await formRef.current.submitForm();
  };

  return {
    onSubmit,
    formKey,
    formControls,
    formRef,
    onFormSubmit,
    extraFunctions,
    extraComponent,
  };
};
