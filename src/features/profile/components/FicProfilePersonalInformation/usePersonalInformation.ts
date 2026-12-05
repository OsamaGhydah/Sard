import { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { getUserOptionValue, openSnackBar } from '@/shared/utils/helpers';
import { userInqueryCRM } from '@/features/auth';
import { DataSourcesIds, SiteId } from '@/shared/config/env';
import { InvokeAPI } from '@/shared/api/apiInvokerController';
import {
  GetUserOptions,
  updateUserInfo,
} from '@/shared/store/actions/UserAccountActions';
import { ControlsFields } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';
import { useFocusEffect } from '@react-navigation/native';
import { RegisterTypeEnum } from '@/features/auth';
import { devLog } from '@/shared/utils/logger';

type InsertResult = {
  success: boolean;
  message?: string;
  insertedData?: any;
};

export function usePersonalInformation() {
  const dispatch = useDispatch();
  const userInfo = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
  );

  const userOptions = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userOptions,
  );

  const authLoading = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isloading,
  );

  const userAccountLoading = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.isloading,
  );

  const [localLoader, setLocalLoader] = useState(false);

  const [showOTPModal, setShowOTPModal] = useState(false);

  const [otpInit, setOtpInit] = useState<{
    email: string;
    phoneNumber: string;
    username: string;
  } | null>(null);

  const pad2 = (n: number) => String(n).padStart(2, '0');

  const formatFinancialDate = (value: any): string | null => {
    if (!value) return null;

    const date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return null;

    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();

    return `${month}-${day}-${year}`;
  };

  useFocusEffect(
    useCallback(() => {
      dispatch(GetUserOptions());

      devLog('Inside Focus');
      return () => {
        // navigation.pop()
        devLog('Clean up Effect');
      };
    }, []),
  );

  const customerId = getUserOptionValue(userOptions, 'CustomerId');

  devLog(customerId, 'C.Id ?');

  const isCorporate =
    getUserOptionValue(userOptions, 'registrationType') ===
    RegisterTypeEnum.Corporate;

  const parseUserInfoDOB = (input?: any): Date | null => {
    if (!input) return null;

    if (input instanceof Date) return isNaN(input.getTime()) ? null : input;

    if (typeof input !== 'string') return null;

    const s = input.trim();

    // ISO: "1970-01-01" or "1970-01-01T..."
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
      const [y, m, d] = s.substring(0, 10).split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      return isNaN(dt.getTime()) ? null : dt;
    }

    // "1/1/1970 12:00:00 AM +00:00"
    const datePart = s.split(' ')[0]; // "1/1/1970"
    const [m, d, y] = datePart.split('/').map(Number);
    if (!m || !d || !y) return null;

    const dt = new Date(y, m - 1, d);
    return isNaN(dt.getTime()) ? null : dt;
  };

  const [editing, setEditing] = useState(false);

  const dobDate = parseUserInfoDOB(userInfo?.dateofbirth);

  const [data, setData] = useState({
    name: userInfo?.fullName,
    nationalId: userInfo?.username,
    dob: userInfo?.dateofbirth ? dobDate : null, // string | null
    email: userInfo?.email,
    mobile: userInfo?.mobilephone,
    customerId: customerId,
  });

  /** Normalize phone whether Formik still has API string or hydrated object. */
  const getPhoneValue = (mobile: any): string => {
    if (!mobile) return '';
    if (typeof mobile === 'string') return mobile.replace(/[^\d]/g, '');
    if (typeof mobile?.phoneValue === 'string') {
      return mobile.phoneValue.replace(/[^\d]/g, '');
    }
    const dial = String(mobile?.dial_code ?? mobile?.key ?? '').replace(
      /[^\d]/g,
      '',
    );
    const local = String(mobile?.value ?? '').replace(/[^\d]/g, '');
    return `${dial}${local}`;
  };

  devLog('User Info: => ', userInfo);
  devLog('USER_OPTIONS =>', userOptions);

  //  const onBlurEmail = (val: string) => {
  //   setData((prev: any) => ({ ...prev, email: val }));
  // };

  // const onBlurMobile = (val: string) => {
  //   setData((prev: any) => ({ ...prev, mobile: val }));
  // };

  devLog(data.nationalId, 'Nat...');

  const normalizeDateStringOnly = (val: any): string | null => {
    if (!val) return null;

    // If already "YYYY-MM-DD"
    if (typeof val === 'string') {
      const s = val.trim();

      // If ISO datetime -> cut first 10 chars
      if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return s.substring(0, 10);

      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

      // If "1/1/1970 12:00:00 AM +00:00"
      const datePart = s.split(' ')[0];
      const [m, d, y] = datePart.split('/').map(Number);
      if (m && d && y) {
        return `${y}-${pad2(m)}-${pad2(d)}`;
      }
    }

    // If Date object sneaks in -> convert to YYYY-MM-DD (local)
    if (val instanceof Date && !isNaN(val.getTime())) {
      return `${val.getFullYear()}-${pad2(val.getMonth() + 1)}-${pad2(val.getDate())}`;
    }

    return null;
  };

  const dob: ControlsFields = {
    controlName: 'dob',
    type: 'date',
    validationType: 'date',
    label: 'Date of birth',
    placeHolder: 'Select date',
    disabled: true,
    defaultValue: normalizeDateStringOnly(data.dob),
    validations: [{ type: 'required', params: ['Date of birth is required'] }],
  };

  const controlsFields: ControlsFields[] = [
    {
      controlName: 'name',
      type: 'text',
      validationType: 'string',
      label: 'Name',
      placeHolder: 'Full name',
      disabled: true,
      defaultValue: data.name || '',
      validations: [
        { type: 'required', params: ['Name is required'] },
        { type: 'min', params: [2, 'Too short'] },
        { type: 'max', params: [80, 'Too long'] },
      ],
    },
    {
      controlName: 'nationalId',
      type: 'text',
      validationType: 'string',
      label: isCorporate ? 'Sponsor Id' : 'NID / Passport No',
      placeHolder: 'XXXXXXXXXXXXXX',
      disabled: true,
      defaultValue: data?.nationalId || '',
      keyboardType: 'numeric',
      validations: [
        { type: 'required', params: ['NID / Passport No is required'] },
        // {
        //   type: 'matches',
        //   params: [/^\d{10,20}$/, 'Numbers only (10–20 digits)'],
        // },
      ],
    },

    ...(isCorporate ? [] : [dob]),

    {
      controlName: 'email',
      type: 'text',
      validationType: 'string',
      label: 'Email',
      placeHolder: 'name@domain.com',
      disabled: !editing,
      defaultValue: data.email || '',
      keyboardType: 'email-address',
      validations: [
        { type: 'required', params: ['Email is required'] },
        { type: 'email', params: ['Invalid email'] },
      ],
    },
    {
      controlName: 'mobile',
      type: 'phoneNumber',
      validationType: 'non',
      label: 'Mobile number',
      placeHolder: '07XXXXXXXX',
      disabled: !editing,
      defaultValue: data?.mobile || '',
      keyboardType: 'numeric',
      validations: [{ type: 'required', params: ['Mobile is required'] }],
    },
    ...(customerId
      ? [
          {
            controlName: 'CustomerId',
            type: 'text',
            validationType: 'non',
            label: 'Customer Id',
            placeHolder: '',
            disabled: true,
            defaultValue: data.customerId || '',
            keyboardType: 'numeric',
            validations: [],
          } as ControlsFields,
        ]
      : []),
  ];

  devLog(userOptions, 'U.Options');

  // ---

  const [formValues, setFormValues] = useState<any>({});
  const handleSave = async (values: any, isValid: any) => {
    if (!isValid) return;

    const nextPhone = getPhoneValue(values?.mobile);
    const prevPhone = getPhoneValue(data.mobile);

    if (data.email !== values.email || prevPhone !== nextPhone) {
      setOtpInit({
        email: values?.email ?? '',
        phoneNumber: nextPhone,
        username: values?.nationalId ?? '',
      });

      setFormValues(() => values);
      // Open OTP Modal
      setShowOTPModal(() => true);
    } else {
      // Same Value not change
      setEditing(false);
    }
  };

  const insertCRMUser = async (
    leadObj: any,
    registerPayload: any,
  ): Promise<InsertResult> => {
    try {
      let res: any = null;

      debugger;
      if (leadObj) {
        const payload = {
          BlackList: 0,
          CityCode: '1',
          CreatedBy: 'ONLINE',
          CreationDate: formatFinancialDate(leadObj?.CreationDate),
          BranchId: leadObj.BranchId,
          CountryCode: leadObj.CountryCode,
          CompanyId: leadObj?.CompanyId,
          CST_SUP_FLAG: leadObj?.CST_SUP_FLAG,
          IndividualOrCompany: leadObj?.Extend?.IndividualOrCompany || 1,
          IsDelete: 0,
          Language: 1,
          LocalOrForeign: leadObj?.Extend?.LocalOrForeign || 1,
          NationalId: registerPayload.UserName,
          Name: registerPayload.FullName,
          OnHold: 0,
          Phone: registerPayload.PhoneNumber,
          StartDate: formatFinancialDate(leadObj?.StartDate),
          Gender: 1,
          Nationality: 'JO',
          Title: leadObj?.Extend?.Title || 18,
          Email: registerPayload.Email,
          BirthDate: formatFinancialDate(registerPayload.DateOfBirth),
          ID: leadObj.ID,
        };

        devLog(payload, 'PAYLOAD');

        res = await InvokeAPI(DataSourcesIds.UpdateCustomer, {
          CustomerObjectValues: JSON.stringify(payload),
          CustomerTypesDataObj: JSON.stringify([1]),
        });
      }

      devLog(res, 'Update on Finance');

      if (res?.IsError) {
        return {
          success: false,
          message: res?.ResponseMessage || 'Failed to update customer',
        };
      }

      devLog(res, 'CRMResData ...');

      const crmResData = ''; /// no need for it

      return { success: true, insertedData: crmResData };
    } catch (err: any) {
      devLog(err, 'Err .');

      return {
        success: false,
        message: err?.message || 'Unexpected error during CRM/DCMS insert',
      };
    }
  };

  const completeEditing = async () => {
    devLog('Verify Completed');
    setShowOTPModal(() => false);
    try {
      setLocalLoader(true);
      // Check value changed or Not  (phone & email),
      const nextPhone = getPhoneValue(formValues?.mobile);
      const prevPhone = getPhoneValue(data.mobile);

      if (formValues.email !== data.email || prevPhone !== nextPhone) {
        const inqueryRes = await userInqueryCRM(
          formValues.nationalId,
          true,
          isCorporate
            ? RegisterTypeEnum.Corporate
            : RegisterTypeEnum.Individual,
        );

        if (inqueryRes.errMessage) {
          openSnackBar(inqueryRes.errMessage, false, false);
          return;
        }
        const leadObj = inqueryRes.leadData;

        devLog(leadObj, 'Lead Obj Previously ...');

        const insertResult = await insertCRMUser(leadObj, {
          Email: formValues?.email,
          FullName: formValues?.name,
          UserName: formValues?.nationalId,
          PhoneNumber: nextPhone,
          enableTwoFactorAuthentication: false,
          isADAuthRequired: false,
          RoleId: 6,
          siteId: SiteId,
          groupId: 1,
          status: 5,
          DateOfBirth: formValues?.dob,
          UserOptions: userOptions,
        });

        devLog(
          'After Insert Promise Return => ',
          insertResult.insertedData,
        );

        if (insertResult.success) {
          // Edit Profile & Refresh Token;

          dispatch(
            updateUserInfo({
              FullName: formValues?.name,
              Email: formValues?.email,
              PhoneNumber: nextPhone,
              DateOfBirth: new Date(formValues?.dob || null),
              UserOptions: userOptions,
            }),
          );

          // const updateProfilePayload = {
          //   FullName: values.fullName || newUserData.fullName,
          //   Email: values.encodedEmail || values.email,
          //   PhoneNumber: values.encodedPhoneNumber || values.mobileNo,
          //   DateOfBirth: null,
          //   UserOptions: userOptions,
          // };
          // const updateUserInfo: any = (payload: any) => {
          //   return async (dispatch: any) => {
          //     try {
          //       // dispatch({ type: START_LOADING });
          //       const formData = new FormData();
          //       formData.append(
          //         'data',
          //         JSON.stringify({ ...payload, UserOptions: [] }),
          //       );
          //       let httpClient: HttpClient = new HttpClient();
          //       // const config = {
          //       // headers: {
          //       // 'content-type': 'multipart/form-data'
          //       // }
          //       // }
          //       httpClient.Put(
          //         `Account/EditProfile`,
          //         formData,
          //         // JSON.stringify({data:payload})
          //         // , formData
          //       );

          //       // ?.then(async (res: any) => {
          //       //   dispatch(
          //       //     RefreshTokenFor(
          //       //       {
          //       //         token: storeState().Auth?.UserTokens?.token,
          //       //         refreshToken: storeState().Auth?.UserTokens?.refreshToken,
          //       //       },
          //       //       true,
          //       //     ),
          //       //   );
          //       //   dispatch({ type: STOP_LOADING });
          //       // })
          //       // .catch(error => {
          //       //   dispatch({ type: STOP_LOADING });
          //       //   openSnackBar('Somthing went wrong', false);

          //       //   console.error('eska error', error);
          //       // });
          //     } catch (error) {
          //       // dispatch({ type: STOP_LOADING });
          //       console.error('error', error);
          //     }
          //   };
          // };
        } else {
          const message =
            insertResult.message || 'Somthing went wrong while insert user';
          openSnackBar(message, false, false);
        }
      }
    } catch {
    } finally {
      setLocalLoader(false);
      devLog('Finally ...');
    }

    // ...
    setData({
      name: formValues.name,
      nationalId: formValues.nationalId,
      dob: userInfo?.dateofbirth ? dobDate : null, // string | null
      email: formValues.email,
      mobile: getPhoneValue(formValues.mobile) || formValues.mobile,
      customerId: data.customerId, // read-only
    });
    setEditing(false);
  };

  const closeEditing = () => {
    devLog('Cancel Verify');
    setOtpInit(null);
    setShowOTPModal(false);
  };

  return {
    editing,
    setEditing,
    localLoader,

    controlsFields,

    authLoading,
    userAccountLoading,

    showOTPModal,
    otpInit,
    closeEditing,
    completeEditing,

    formValues,
    setFormValues,
    handleSave,

    isCorporate,
    // Extra onBlur functions
    // extraOnBlur: {
    //   email: onBlurEmail,
    //   mobile: onBlurMobile
    // }
  };
}
