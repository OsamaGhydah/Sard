import { useRef } from 'react';
import { ControlsFields } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';
import { Colors } from '@/shared/theme/colors';
import { IconRoutes } from '@/assets/SVGs/IconMapper';
import { createStyles as createFieldStyles } from '@/features/auth/components/LoginForm/LoginForm.styles';
import {
  UseRegisterStepArgs,
  UseRegisterStepReturn,
} from '@/features/auth/steps/register/RegisterStep.types';

const fieldStyles = createFieldStyles(Colors);

const OPTIONAL_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Same field look as the login form: label above, bordered input.
const fieldStyle = {
  inputContainer: fieldStyles.inputContainer,
  labelStyle: fieldStyles.fieldLabel,
  iconColor: Colors.textMuted,
};

// Register step 1: plain identity form. Password is not here, it has its
// own step after the OTP.
export const useRegisterStep = ({
  onSubmit,
}: UseRegisterStepArgs): UseRegisterStepReturn => {
  const formikRef = useRef<any>(null);

  const formControls: ControlsFields[] = [
    {
      controlName: 'username',
      type: 'text',
      defaultValue: '',
      validationType: 'string',
      validations: [
        { type: 'required', params: ['National ID (NNI) is required'] },
      ],
      placeHolder: 'NNI',
      label: 'National ID number (NNI)',
      icon: 'UserCircleIcon',
      iconDisabled: true,
      keyboardType: 'default',
      ...fieldStyle,
    },
    {
      controlName: 'fullName',
      type: 'text',
      defaultValue: '',
      validationType: 'string',
      validations: [
        { type: 'required', params: ['Name Required'] },
        { type: 'parts', params: [3, 'Name must contain at least 3 parts'] },
      ],
      placeHolder: 'Full Name',
      label: 'Full name',
      icon: 'UserCircleIcon',
      iconDisabled: true,
      ...fieldStyle,
    },
    {
      controlName: 'dateOfBirth',
      type: 'date',
      defaultValue: '',
      validationType: 'string',
      validations: [{ type: 'required', params: ['DOB Required'] }],
      placeHolder: 'DD / MM / YYYY',
      label: 'Date of birth',
      ...fieldStyle,
    },
    {
      controlName: 'mobileNo',
      type: 'phoneNumber',
      defaultValue: '',
      validationType: 'string',
      validations: [{ type: 'required', params: ['mobileNo Required'] }],
      placeHolder: '962XXXXXXXXX',
      label: 'Phone number',
      icon: IconRoutes.PhoneIcon,
      ...fieldStyle,
    },
    {
      controlName: 'email',
      type: 'text',
      defaultValue: '',
      validationType: 'string',
      // Optional: only checked when something is typed.
      validations: [
        {
          type: 'matches',
          params: [
            OPTIONAL_EMAIL_REGEX,
            { message: 'Invalid email', excludeEmptyString: true },
          ],
        },
      ],
      placeHolder: 'name@example.com',
      label: 'Email (optional)',
      icon: 'EmailIcon',
      ...fieldStyle,
    },
  ];

  const onSubmitForm = (values: any, isValid: boolean) => {
    if (!isValid) return;
    onSubmit({
      userName: values.username,
      fullName: values.fullName,
      dateOfBirth: values.dateOfBirth,
      mobileNo: values?.mobileNo?.phoneValue,
      email: values.email || '',
    });
  };

  return { formControls, formikRef, onSubmit: onSubmitForm };
};
