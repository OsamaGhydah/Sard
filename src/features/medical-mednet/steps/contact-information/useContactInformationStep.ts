import { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { ControlsFields } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { openSnackBar } from '@/shared/utils/helpers';
import {
  MedicalContactInfo,
  MedicalStepProps,
} from '@/features/medical-mednet/types';
import { updatePolicyMember } from '@/features/medical-mednet/api/mednet.api';
import { MednetMedicalFormKeys } from '@/features/medical-mednet/formKeys';

type Args = { props: MedicalStepProps };

export function useMedicalContactInformationStep({ props }: Args) {
  const formKey = MednetMedicalFormKeys.contactInformation;
  const formikRef = useRef<any>(null);

  const userInfo = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
  );
  const isGuest = userInfo?.isGuestUser;

  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otpMethod, setOtpMethod] = useState<1 | 2>(1);
  const [countryCode, setCountryCode] = useState('JO');

  const defaultEmail =
    props.additionalDetails?.personalDetails?.email ||
    props.additionalDetails?.contactInfo?.email ||
    (isGuest ? '' : userInfo?.email) ||
    '';

  const defaultMobile =
    props.additionalDetails?.personalDetails?.mobileNumber ||
    props.additionalDetails?.contactInfo?.phone ||
    (isGuest ? '' : userInfo?.mobilephone) ||
    '';

  const extraFunctions = useMemo(
    () => ({
      onChange: {
        mobileNumber: (val: any) => {
          setCountryCode(val?.code);
          if (val?.code !== 'JO') {
            setOtpMethod(2);
          }
        },
      },
    }),
    [],
  );

  useEffect(() => {
    if (countryCode !== 'JO') setOtpMethod(2);
  }, [countryCode]);

  const formControls: ControlsFields[] = useMemo(
    () => [
      {
        controlName: 'email',
        type: 'text',
        defaultValue: defaultEmail,
        validationType: 'string',
        validations: [
          { type: 'required', params: ['Email is Required'] },
          { type: 'email', params: ['Invalid Email'] },
        ],
        placeHolder: 'example@email.com',
        label: 'Email Address',
      },
      {
        controlName: 'mobileNumber',
        type: 'phoneNumber',
        defaultValue: defaultMobile,
        validationType: 'string',
        validations: [
          { type: 'required', params: ['Mobile Number is Required'] },
        ],
        label: 'Mobile Number',
      },
    ],
    [defaultEmail, defaultMobile],
  );

  useEffect(() => {
    const personalDetails: any = props.additionalDetails?.personalDetails;
    if (personalDetails?.mobileNumber?.code) {
      setCountryCode(personalDetails?.mobileNumber?.code);
    }
  }, []);

  const completeEditing = async () => {
    setShowOTPModal(false);
    props.setAdditionalDetails((prev: any) => ({
      ...prev,
      isOtpVerified: true,
    }));

    // Call update Member (Main Member): update email and phone number
    try {
      const formValues = formikRef.current?.values ?? {};
      const phoneValue =
        formValues?.mobileNumber?.phoneValue ?? formValues?.mobileNumber ?? '';
      const emailFromForm = formValues?.email ?? null;

      const previousRow =
        props.additionalDetails?.insertMemberRes?.oMember ??
        props.additionalDetails?.apiPolicyMembers?.find(
          (r: any) => Number(r?.Relation) === 1,
        ) ??
        null;

      const policyId =
        props.additionalDetails?.insertPolicyRes?.PolicyID ??
        props.additionalDetails?.PolicyID;

      const planDetails = props.additionalDetails?.planDetails ?? {};
      const personalDetails = props.additionalDetails?.personalDetails;

      const email =
        emailFromForm ??
        props.additionalDetails?.contactInfo?.email ??
        personalDetails?.email ??
        null;

      const mobileNo =
        '+' + phoneValue ||
        props.additionalDetails?.contactInfo?.phone ||
        personalDetails?.mobileNumber ||
        null;

      if (previousRow && policyId) {
        props.setIsLoading(true);
        await updatePolicyMember({
          fullName: personalDetails?.fullName || '',
          nationalId: personalDetails?.nationalId || '',
          gender: personalDetails?.gender || '',
          dateOfBirth: personalDetails?.dateOfBirth || '',
          maritalStatus: planDetails?.maritalStatus ?? '',
          classId: planDetails?.class ?? '',
          policyId,
          previousRow,
          email,
          mobileNo,
        });
      }
    } catch {
      openSnackBar('Failed to update contact info', false, true);
    } finally {
      props.setIsLoading(false);
      props.continueFunc();
    }
  };

  const onFormSubmit = async () => {
    await formikRef.current?.submitForm?.();
  };

  const onSubmit = (values: any) => {
    const phoneValue =
      values?.mobileNumber?.phoneValue ?? values?.mobileNumber ?? '';

    const contactInfo: MedicalContactInfo = {
      fullName: values?.fullName,
      email: values?.email,
      phone: phoneValue,
    };

    props.setAdditionalDetails((prev: any) => ({
      ...prev,
      contactInfo: {
        ...contactInfo,
        verificationMethod: otpMethod,
        phoneLocal: values?.mobileNumber?.value,
        countryCode: values?.mobileNumber?.code,
      },
      personalDetails: {
        ...(prev?.personalDetails ?? prev?.personalInfo),
        email:
          (prev?.personalDetails ?? prev?.personalInfo)?.email ?? values?.email,
        mobileNumber:
          (prev?.personalDetails ?? prev?.personalInfo)?.mobileNumber ??
          phoneValue,
        fullName:
          (prev?.personalDetails ?? prev?.personalInfo)?.fullName ??
          values?.fullName,
      },
    }));

    setShowOTPModal(true);
  };

  return {
    formKey,
    formikRef,
    formControls,
    onSubmit,
    onFormSubmit,
    showOTPModal,
    setShowOTPModal,
    completeEditing,
    otpMethod,
    setOtpMethod,
    countryCode,
    extraFunctions,
  };
}
