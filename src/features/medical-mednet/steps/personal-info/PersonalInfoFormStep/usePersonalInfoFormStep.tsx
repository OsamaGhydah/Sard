import { useMemo, useRef, useState } from 'react';
import { ControlsFields } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';
import {
  UsePersonalInfoFormStepArgs,
  UsePersonalInfoFormStepReturn,
} from '@/features/medical-mednet/steps/personal-info/PersonalInfoFormStep/PersonalInfoFormStep.types';
import { MednetMedicalFormKeys } from '@/features/medical-mednet/formKeys';
import { MedicalPersonalInfo } from '@/features/medical-mednet/types';
import RNFS from 'react-native-fs';
import {
  getAgeFromDateOfBirthString,
  normalizeDateOfBirthInput,
  openSnackBar,
} from '@/shared/utils/helpers';
import { FileAttachment } from '@/features/travel';
import { gender } from '@/features/medical-mednet/constants';
import { mednetMedicalReportCode, productCode } from '@/shared/config/env';
import { useRoute } from '@react-navigation/native';
import {
  addToCartSingleProductApi,
  deactivateAllCartsApi,
  updateCartInfoApi,
} from '@/shared/api/cart.api';
import { shippingOrder } from '@/shared/api/apiInvokerController';
import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { devLog } from '@/shared/utils/logger';

const DEFAULT_DATA: MedicalPersonalInfo = {
  gender: '1',
  nationalId: '',
  fullName: '',
  dateOfBirth: '',
  address: '',
  height: '',
  weight: '',
};

export function usePersonalInfoFormStep({
  props,
}: UsePersonalInfoFormStepArgs): UsePersonalInfoFormStepReturn {
  const userInfo = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
  );

  const extractedData: any = props.userData;

  const route: any = useRoute();
  const formKey = MednetMedicalFormKeys.personalInfo;
  const formikRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  // Guards against double submits: `isLoading` only updates on the next render,
  // so rapid taps can enter onSubmit again before the state flips and advance
  // the stepper more than once.
  const isSubmittingRef = useRef(false);

  const shouldRequireAttachment = false;

  // Temp Commented For Test Only,
  // const shouldRequireAttachment =
  //   String((props.additionalDetails as any)?.fillMethod ?? '').toLowerCase() ===
  //     'manual' &&
  //   !(
  //     Array.isArray((props.additionalDetails as any)?.idFiles) &&
  //     (props.additionalDetails as any)?.idFiles?.length > 0
  //   );

  const attachmentControl: ControlsFields[] = useMemo(() => {
    if (!shouldRequireAttachment) return [];
    return [
      {
        controlName: 'document',
        type: 'FileUpload',
        fileResponse: '',
        validations: [
          { type: 'required', params: ['Upload Document is Required'] },
        ],
        validationType: 'array',
        defaultValue: '',
        hideDownloadIcon: true,
        hideEyeIcon: true,
        closeModalAfterAdd: true,
        openfileButtonText: 'Add Attachment',
        submitAttchmentText: 'Upload Document',
        buttonText: 'Upload Document',
        modalTitle: 'Upload Attachment',
        placeHolder: 'Add Attachment',
        fileType: ['pdf', 'jpg', 'png'],
        hideCancelIcon: false,
      } as any,
    ];
  }, [shouldRequireAttachment]);

  const defaultDateOfBirth = useMemo(() => {
    const raw =
      extractedData?.dateOfBirth ||
      props.additionalDetails?.personalDetails?.dateOfBirth ||
      (!userInfo?.isGuestUser && userInfo?.dateofbirth) ||
      '';
    return raw ? normalizeDateOfBirthInput(String(raw)) : '';
  }, [
    extractedData?.dateOfBirth,
    props.additionalDetails?.personalDetails?.dateOfBirth,
    userInfo?.dateofbirth,
    userInfo?.isGuestUser,
  ]);

  const dobMinimumDate = useMemo(() => {
    const today = new Date();
    const min = new Date(today);
    min.setFullYear(today.getFullYear() - 60);
    return min.toISOString();
  }, []);

  devLog(extractedData?.fullName, 'Extracted');
  devLog(props.additionalDetails.personalDetails?.fullName, 'add.P.Full');

  props.additionalDetails.personalDetails;
  const formControls: ControlsFields[] = [
    {
      controlName: 'gender',
      type: 'select',
      defaultValue:
        extractedData?.gender ||
        props.additionalDetails?.personalDetails?.gender ||
        DEFAULT_DATA.gender,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Gender is Required'] }],
      placeHolder: 'Select',
      label: 'Gender',
      listKey: 'id',
      listValue: 'name',
      listItems: gender,
      sourceType: 'static',
    },
    {
      controlName: 'nationalId',
      type: 'text',
      defaultValue:
        extractedData?.nationalId ||
        props.additionalDetails?.personalDetails?.nationalId ||
        (!userInfo?.isGuestUser && userInfo?.username) ||
        '',
      validationType: 'string',
      validations: [
        { type: 'required', params: ['National ID is Required'] },
        {
          type: 'max',
          params: [10, 'National ID must be at least 10 characters'],
        },
        {
          type: 'min',
          params: [10, 'National ID must be at least 10 characters'],
        },
      ],
      placeHolder: 'Enter National ID',
      label: 'National ID Number',
      keyboardType: 'numeric',
      maxLength: 10,
    },
    {
      controlName: 'fullName',
      type: 'text',
      defaultValue:
        extractedData?.fullName ||
        props.additionalDetails.personalDetails?.fullName ||
        (!userInfo?.isGuestUser && userInfo?.fullName) ||
        '',
      validationType: 'string',
      validations: [{ type: 'required', params: ['Name is Required'] }],
      placeHolder: 'Enter full name',
      label: 'Name',
    },
    {
      controlName: 'dateOfBirth',
      type: 'date',
      defaultValue: defaultDateOfBirth,
      validationType: 'string',
      validations: [
        { type: 'required', params: ['Date of birth is required'] },
      ],
      placeHolder: 'dd/mm/yyyy',
      label: 'Date of birth',
      maximumDate: new Date().toISOString(),
      minimumDate: dobMinimumDate,
    },
    {
      controlName: 'address',
      type: 'text',
      defaultValue: props.additionalDetails.personalDetails?.address,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Address is Required'] }],
      placeHolder: 'Enter address',
      label: 'Address',
    },
    {
      controlName: 'height',
      type: 'text',
      defaultValue:
        extractedData?.height ||
        props.additionalDetails?.personalDetails?.height ||
        DEFAULT_DATA.height ||
        '',
      validationType: 'string',
      validations: [{ type: 'required', params: ['Height is Required'] }],
      placeHolder: 'Enter height (cm)',
      label: 'Height (cm)',
      maxLength: 3,
      keyboardType: 'numeric',
    },
    {
      controlName: 'weight',
      type: 'text',
      defaultValue:
        extractedData?.weight ||
        props.additionalDetails?.personalDetails?.weight ||
        DEFAULT_DATA.weight ||
        '',
      validationType: 'string',
      validations: [{ type: 'required', params: ['Weight is Required'] }],
      placeHolder: 'Enter weight (kg)',
      label: 'Weight (kg)',
      maxLength: 3,
      keyboardType: 'numeric',
    },
    {
      controlName: 'email',
      type: 'text',
      defaultValue:
        props.additionalDetails.personalDetails?.email ||
        (!userInfo?.isGuestUser && userInfo?.email),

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
      defaultValue:
        props?.additionalDetails?.personalDetails?.mobileNumber ||
        (!userInfo?.isGuestUser ? userInfo?.mobilephone : ''),
      validationType: 'non',
      validations: [
        { type: 'required', params: ['Mobile Number is Required'] },
      ],
      label: 'Mobile Number',
      keyboardType: 'numeric',
    },
    ...attachmentControl,
  ];

  const toIdFiles = async (file: any): Promise<FileAttachment[] | null> => {
    try {
      if (!file?.uri) return null;
      const base64 = await RNFS.readFile(file.uri, 'base64');
      const sizeInBytes = Math.ceil((base64.length * 3) / 4);
      return [
        {
          side: 'front',
          fileName: '',
          base64,
          documentType: file?.type,
          name: file?.name,
          size: sizeInBytes,
          type: file?.type,
        },
      ];
    } catch (e) {
      devLog('Failed to read attachment', e);
      return null;
    }
  };

  const buildAdditionalDetails = (args: {
    personalDetails: MedicalPersonalInfo;
  }) => {
    return {
      ...props.additionalDetails,
      personalDetails: args.personalDetails,
      productCode:
        (props.additionalDetails as any)?.productCode ?? productCode.medical,
      reportCode:
        (props.additionalDetails as any)?.reportCode ?? mednetMedicalReportCode,
      _shippingOrderAdded:
        Boolean((props.additionalDetails as any)?._shippingOrderAdded) ?? false,
    };
  };

  const ensureCartId = async (args: {
    cartId: any;
    additionalDetails: any;
    quantity: number;
    productId: any;
  }) => {
    const AdditionalInfo = JSON.stringify(args.additionalDetails);

    if (args.cartId) {
      await updateCartInfoApi({
        productId: args.productId,
        quantity: args.quantity,
        cartType: 1,
        AdditionalInfo,
        cartId: args.cartId,
      });
      return args.cartId;
    }

    await deactivateAllCartsApi();
    const addRes = await addToCartSingleProductApi({
      additionalDetails: AdditionalInfo,
      CartType: 1,
      ProductId: args.productId,
      Quantity: args.quantity,
    });

    return addRes;
  };

  const ensureShippingAddressOnce = async (args: {
    cartId: any;
    alreadyAdded: boolean;
  }) => {
    if (args.alreadyAdded) return true;
    if (!args.cartId) return false;

    const bdyReq = {
      ShippingAddresssId: 0,
      billingAddressId: 0,
      NewAddressForm: {
        ContactName: '',
        Phone: '',
        Latitude: null,
        Longitude: null,
        AddressLine1: '',
        AddressLine2: '',
        StateOrProvinceId: null,
        DistrictId: null,
        ZipCode: null,
        email: '',
      },
      UseShippingAddressAsBillingAddress: true,
      NewBillingAddressForm: {},
      cartTypes: 1,
      isPickuped: true,
      warehouseId: 9,
      AdditionalInfo: [],
    };

    await shippingOrder(bdyReq);
    return true;
  };

  const onSubmit = async (values: any) => {
    if (isSubmittingRef.current) return;

    const quantity = 1000;
    const productId = route.params!.ProductId;

    const age = getAgeFromDateOfBirthString(values?.dateOfBirth);
    if (age == null) {
      openSnackBar('Invalid date of birth', false, true);
      return;
    }
    if (age > 60) {
      openSnackBar('Age must be 60 or less', false, true);
      return;
    }

    try {
      isSubmittingRef.current = true;
      setIsLoading(true);
      props.setIsLoading?.(true);
      let idFilesForSubmit: FileAttachment[] | null = null;
      if (shouldRequireAttachment) {
        const picked = Array.isArray(values?.document)
          ? values.document[0]
          : null;
        idFilesForSubmit = await toIdFiles(picked);
        if (!idFilesForSubmit?.length) {
          openSnackBar('Upload Document is Required', false, true);
          return;
        }
      }

      const genderItem = gender.find(
        g => String(g.id) === String(values.gender),
      );
      const genderLabel = genderItem?.name ?? '';

      const personalDetails: MedicalPersonalInfo = {
        fullName: values.fullName,
        nationalId: values.nationalId,
        gender: values.gender,
        genderLabel,
        dateOfBirth: values.dateOfBirth,
        address: values.address,
        height: values.height,
        weight: values.weight,
        email: values.email,
        mobileNumber: values.mobileNumber,
        // ...(idFilesForSubmit?.length
        //   ? ({ idFiles: idFilesForSubmit } as any)
        //   : {}),
      };

      const additionalDetails = buildAdditionalDetails({ personalDetails });

      const previousCartId = (props.additionalDetails as any)?.cartId || '';

      const cartId = await ensureCartId({
        cartId: previousCartId,
        additionalDetails,
        quantity,
        productId,
      });

      const shippingAlreadyAdded = Boolean(
        (props.additionalDetails as any)?._shippingOrderAdded,
      );

      try {
        await ensureShippingAddressOnce({
          cartId,
          alreadyAdded: shippingAlreadyAdded,
        });
      } catch {
        openSnackBar(
          'Shipping address was not added. Please try again.',
          false,
          true,
        );
        return;
      }

      props.setUserData?.(values);

      props.setAdditionalDetails({
        ...additionalDetails,
        personalDetails,
        cartId,
        _shippingOrderAdded: true,
      });

      props.continueFunc();
    } catch (err) {
      devLog(err, 'Err ...');
      openSnackBar('Somthing went wrong on submit', false, true);
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
      props.setIsLoading?.(false);
    }
  };

  return {
    formKey,
    formikRef,
    formControls,
    onSubmit,
    isLoading,
  };
}
