import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { InvokeAPI, Register } from '@/shared/api/apiInvokerController';
import { DataSourcesIds, SiteId } from '@/shared/config/env';
import { openSnackBar } from '@/shared/utils/helpers';
import {
  setIsRegisteringOff,
  setIsRegisteringOn,
  setSendingOff,
  setSendingOn,
  setVerifyingOff,
  setVerifyingOn,
} from '@/shared/store/actions/AuthActions';
import { Routes } from '@/shared/navigation/routes';
import {
  FormOtp,
  InsertResult,
  UseRegisterStepperArgs,
  UseRegisterStepperReturn,
} from '@/features/auth/components/RegisterStepper/RegisterStepper.types';
import { sendCode, verifyCode } from '@/shared/api/account.api';
import { OtpPurpose } from '@/shared/constants/OtpPurposeEnum';
import { RegisterStepsEnum } from '@/features/auth/components/RegisterStepper/RegisterSteps.enum';
import { RegisterTypeEnum } from '@/features/auth/components/RegisterType/RegisterType.types';
import { devLog } from '@/shared/utils/logger';

export const UseRegisterStepper = ({
  navigation,
  registerType = RegisterTypeEnum.Individual,
}: UseRegisterStepperArgs): UseRegisterStepperReturn => {
  const dispatch = useDispatch();

  const isCorporate = registerType === RegisterTypeEnum.Corporate;

  const [activeStep, setActiveStep] = useState(RegisterStepsEnum.REGISTER);

  const [formOTP, setFormOTP] = useState<FormOtp>({
    username: '',
    provider: 0,
    code: '',
  });

  const [userInfo, setUserInfo] = useState<any>(null);

  const [registerValue, setRegisterValue] = useState<any>(null);
  const [failMessage, setFailMessage] = useState<string | undefined>();

  const goToLogin = useCallback(() => {
    // Register can be the first auth screen (opened from onboarding).
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.replace(Routes.Login);
  }, [navigation]);

  const goBack = useCallback(() => {
    switch (activeStep) {
      case RegisterStepsEnum.REGISTER:
        goToLogin();
        break;
      case RegisterStepsEnum.PASSWORD:
        // The code is already used: going back means verifying again.
        setActiveStep(RegisterStepsEnum.SEND_CODE);
        break;
      case RegisterStepsEnum.FAIL:
        setActiveStep(RegisterStepsEnum.PASSWORD);
        break;
      case RegisterStepsEnum.SUCCESS:
        goToLogin();
        break;
      default:
        setActiveStep(prev => prev - 1);
    }
  }, [activeStep, goToLogin]);

  const formatFinancialDate = (value: any): string | null => {
    if (!value) return null;

    const date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return null;

    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();

    return `${month}-${day}-${year}`;
  };

  const insertCRMUser = async (
    leadObj: any,
    registerPayload: any,
  ): Promise<InsertResult> => {
    try {
      // const payload = {
      //   ConvertToCustomer: false,
      //   IsInquiry: false,
      //   IsInquiryById: false,
      //   LeadObj: toFirstSchema(normalizeLeadObj(leadPayload)),
      // };
      // const crmRes: any = await InvokeAPI(DataSourcesIds.insertLead, payload);
      // if (crmRes?.IsError) {
      //   return {
      //     success: false,
      //     message: crmRes?.ResponseMessage || 'Failed to insert CRM lead',
      //   };
      // }

      try {
        // const crmResData: any = crmRes?.Data ? JSON.parse(crmRes?.Data) : {};

        // console.log(leadPayload, 'From Insert CRM User ....');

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
            Name2: leadObj?.Name2,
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

          registerPayload.UserOptions = [
            // A.T (To Remove using SponsorID in corporate Case)
            // isCorporate
            //   ? {
            //       PropertyName: 'SponsorID',
            //       Value: crmResData?.COMMERCIAL_REG,
            //       IsVisible: true,
            //     }
            //   :
            {
              PropertyName: 'nationalId',
              Value: registerPayload?.UserName,
              IsVisible: false,
              IsEditable: false,
            },
            {
              PropertyName: 'registrationType',
              Value: isCorporate
                ? RegisterTypeEnum.Corporate
                : RegisterTypeEnum.Individual,
              IsVisible: true,
              IsEditable: false,
            },
            // {
            //   PropertyName: 'leadId',
            //   Value: crmResData?.ACCOUNT_ID,
            //   IsVisible: true,
            //   IsEditable: false,
            // },
            {
              PropertyName: 'CustomerId',
              Value: leadObj?.ID || null,
              IsVisible: true,
              IsEditable: true,
            },
          ];

          const res = await InvokeAPI(DataSourcesIds.UpdateCustomer, {
            CustomerObjectValues: JSON.stringify(payload),
            CustomerTypesDataObj: JSON.stringify([1]),
          });

          devLog(res, 'Update on Finance');
        }

        await Register(registerPayload);
        return { success: true };
      } catch (err: any) {
        return {
          success: false,
          message: err?.message || 'Failed to register in DCMS',
        };
      }
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Unexpected error during CRM/DCMS insert',
      };
    }
  };

  // Step 1 -> choose OTP method.
  const handleRegisterStepSubmit = async (formValue: any) => {
    setRegisterValue(formValue);
    setFormOTP(prev => ({ ...prev, username: formValue.userName }));
    setUserInfo({
      username: formValue.userName,
      userName: formValue.userName,
      phoneNumber: formValue.mobileNo,
      mobileNo: formValue.mobileNo,
      email: formValue.email || '',
      encodedPhoneNumber: formValue.mobileNo,
      encodedEmail: formValue.email || '',
    });
    setActiveStep(RegisterStepsEnum.SEND_CODE);
  };

  const sendRegistrationCode = async (provider: number) => {
    try {
      dispatch(setSendingOn());
      await sendCode(
        provider,
        userInfo,
        formOTP.username,
        OtpPurpose.Registration,
      );
      setFormOTP(prev => ({ ...prev, provider }));
      return true;
    } catch (err) {
      devLog('Err in SendCode', err);
      openSnackBar(
        'The process could not be completed. Please verify your phone/email.',
        false,
        true,
      );
      return false;
    } finally {
      dispatch(setSendingOff());
    }
  };

  const handleSendCodeStepSubmit = async (provider: number) => {
    if (await sendRegistrationCode(provider)) {
      setActiveStep(RegisterStepsEnum.VERIFY_CODE);
    }
  };

  const resendCode = () => sendRegistrationCode(formOTP.provider);

  const handleVerifyStepSubmit = async (code: string) => {
    try {
      dispatch(setVerifyingOn());
      await verifyCode({
        Code: code,
        Username: formOTP.username,
        Purpose: OtpPurpose.Registration,
        Provider: formOTP.provider,
      });
      setFormOTP(prev => ({ ...prev, code }));
      setActiveStep(RegisterStepsEnum.PASSWORD);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        'Invalid or expired code. Please try again.';
      openSnackBar(message, false, true);
    } finally {
      dispatch(setVerifyingOff());
    }
  };

  // Last step: create the account (CRM update + DCMS register).
  const handlePasswordSubmit = async (password: string) => {
    try {
      dispatch(setIsRegisteringOn());
      const insertResult = await insertCRMUser(registerValue?.leadObj, {
        Email: registerValue.email,
        FullName: registerValue.fullName,
        UserName: registerValue.userName,
        PhoneNumber: registerValue.mobileNo,
        Password: password,
        enableTwoFactorAuthentication: false,
        isADAuthRequired: false,
        isEskaCoreIntegration: true,
        referrerCode: registerValue.referrerCode || '',
        RoleId: 6,
        siteId: SiteId,
        groupId: 1,
        status: 5,
        DateOfBirth: registerValue.dateOfBirth,
        UserOptions: [],
      });
      setFailMessage(insertResult.message);
      setActiveStep(
        insertResult.success
          ? RegisterStepsEnum.SUCCESS
          : RegisterStepsEnum.FAIL,
      );
    } catch (err: any) {
      devLog(err, 'In Registration');
      setFailMessage(err?.message);
      setActiveStep(RegisterStepsEnum.FAIL);
    } finally {
      dispatch(setIsRegisteringOff());
    }
  };

  const retryPassword = () => setActiveStep(RegisterStepsEnum.PASSWORD);

  return {
    activeStep,
    formOTP,
    userInfo,
    registerValue,
    failMessage,
    goBack,
    goToLogin,
    handleRegisterStepSubmit,
    handleSendCodeStepSubmit,
    handleVerifyStepSubmit,
    handlePasswordSubmit,
    retryPassword,
    resendCode,
  };
};
