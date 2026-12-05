import { ControlsFields } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';
import {
  UseTripDetailsArgs,
  UseTripDetailsReturn,
} from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep2/VehicleDetailsStep2.types';
import { useRef, useMemo, useEffect } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { createStyles } from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep2/VehicleDetailsStep2.styles';
import { Colors } from '@/shared/theme/colors';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import DividerWithText from '@/shared/components/DividerWithText/DividerWithText';
import PlateNumberRow from '@/features/motor-new/components/PlateNumberRow/PlateNumberRow';
import { ActionTypes, Validator } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilderEnum';
import { GetVehicleApi } from '@/features/motor-new/api/jif.api';
import { openSnackBar } from '@/shared/utils/helpers';
import { devLog } from '@/shared/utils/logger';




export const useVehicleDetails2 = ({
  props,
}: UseTripDetailsArgs): UseTripDetailsReturn => {
  const formKey = 'VehicleDetailsStep2';

  useEffect(() => {
    if (props.userData?.PLATE_NUM || props.userData?.REGISTRATION_NUMBER || props.userData?.CHASE_NUM) {
      props.setStepDesciption?.(
        'Confirm all information extracted matches your license. incorrect information may cause conflict.',
      );
    } else {
      props.setStepDesciption?.(
        'Enter your registration and plate number or your chassis number to view vehicle information',
      );
    }


  }, []);

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const fieldState = useSelector(
    (state: SystemReducerStatesType) =>
      state.FormBuilder[formKey]?.fields,
    shallowEqual
  );

  const formRef = useRef<any>(null);

  let formControls: ControlsFields[] = [
    {
      controlName: 'plateNumberRow',
      type: 'component',
      defaultValue: '',
      validationType: 'string',
      validations: [],
    },
    {
      controlName: 'PLATE_DIST',
      type: 'text',
      hiddenField: true,
      defaultValue: props?.userData?.PLATE_DIST,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Plate Dist is Required'] }],
      placeHolder: 'Plate Dist',
      label: 'Plate Dist',
    },
    {
      controlName: 'PLATE_NUM',
      type: 'text',
      hiddenField: true,
      defaultValue: props?.userData?.PLATE_NUM,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Plate Number is Required'] }],
      placeHolder: 'Plate Number',
      label: 'Plate Number',
      dependencies: [
        {
          dependentField: 'PLATE_NUM',
          type: 'text',
          conditions: [{ validator: Validator.NotEmpty }],
          actions: [{ type: ActionTypes.Disable, targetKey: 'CHASE_NUM' }, { type: ActionTypes.ConvertToOptional, targetKey: 'CHASE_NUM' }]
        }
      ]
    },
    {
      controlName: 'REGISTRATION_NUMBER',
      type: 'text',
      defaultValue: props?.userData?.REGISTRATION_NUMBER,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Registration Number is Required'] }],
      placeHolder: 'Registration Number',
      label: 'Registration Number',
    },
    {
      controlName: 'or',
      type: 'component',
      defaultValue: "",
      validationType: 'string',
      validations: [],
    },
    {
      controlName: 'CHASE_NUM',
      type: 'text',
      defaultValue: props?.userData?.CHASE_NUM,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Chassis Number is Required'] }],
      placeHolder: 'Chassis Number',
      label: 'Chassis Number',
      dependencies: [
        {
          dependentField: 'CHASE_NUM',
          type: 'text',
          conditions: [{ validator: Validator.NotEmpty }],
          actions: [
            { type: ActionTypes.Disable, targetKey: 'REGISTRATION_NUMBER' },
            { type: ActionTypes.Disable, targetKey: 'PLATE_DIST' },
            { type: ActionTypes.Disable, targetKey: 'PLATE_NUM' },
            { type: ActionTypes.Disable, targetKey: 'plateNumberRow' },
            { type: ActionTypes.ChangeValue, targetKey: 'REGISTRATION_NUMBER', actionValue: '' },
            { type: ActionTypes.ChangeValue, targetKey: 'PLATE_DIST', actionValue: '' },
            { type: ActionTypes.ChangeValue, targetKey: 'PLATE_NUM', actionValue: '' },
            { type: ActionTypes.ConvertToOptional, targetKey: 'REGISTRATION_NUMBER' },
            { type: ActionTypes.ConvertToOptional, targetKey: 'PLATE_DIST' },
            { type: ActionTypes.ConvertToOptional, targetKey: 'PLATE_NUM' },

          ]
        }
      ]
    }
  ];


  const extraFunctions = {

  };

  const extraComponent = {
    plateNumberRow: {
      component: PlateNumberRow,
    },
    or: {
      component: DividerWithText,
    },

  };




  const onSubmit = async (value: any, isValed: boolean) => {

    const enteredVehicle = {
      REGISTRATION_NUMBER: value?.REGISTRATION_NUMBER ?? '',
      PLATE_NUM: value?.PLATE_NUM ?? '',
      CHASE_NUM: value?.CHASE_NUM ?? '',
      // CHASE_NUM: "JTDKN36U105116980",
      // CHASE_NUM: "LC0C76C47R4710227",
      // PLATE_DIST: "66",
      // REGISTRATION_NUMBER: "1331563023",
      // PLATE_NUM: "33056",
      PLATE_DIST: value?.PLATE_DIST ?? '',
    };

    let payload = {
      ...enteredVehicle,
      ESTABLISHMENT_NATIONAL_ID: "",
      TENDER_FLAG: "",
      USER_ID: "",
      PASSWORD: "",
      TENDER_NUMBER: null,
      FIRST_NAME: "",
      FATHER_NAME: "",
      GRFATHER_NAME: "",
      FAMILY_NAME: "",
      OWNER_NATIONAL_ID: "",
      ESTABLISHMENT_NAME: "",
    }




    try {
      const res = await GetVehicleApi(payload);
      props.setUserData?.(enteredVehicle);
      props.setAdditionalDetails?.({
        ...props.additionalDetails,
        ...(res && typeof res === 'object' && !Array.isArray(res) ? res : {}),
        // Restores the form when the user comes back from a later step.
        enteredVehicle,
      });
      isValed && props.continueFunc()
    } catch (error) {
      devLog(error, 'GetVehicleApi error');
      openSnackBar('Something went wrong !', false, true);
    }
  };



  const onFormSubmit = async () => {
    await formRef.current.submitForm();
  };






  return {
    onSubmit,
    formKey,
    formControls,
    extraFunctions,
    extraComponent,
    formRef,
    onFormSubmit,
  };
};
