import { useEffect, useState } from 'react';
import { getDeviceId, FortRequestObject } from 'rn-amazon-payment-services';
import { openSnackBar } from '@/shared/utils/helpers';
import { generateSDK_Token } from '@/features/payment/api/payFort.api';
import { useDispatch } from 'react-redux';
import { devLog } from '@/shared/utils/logger';

export const usePayFortSDK = ({
  reqObj,
  props,
}: {
  reqObj?: FortRequestObject;
  props?: any;
}) => {
  const [showStandardCheckout, setShowStandardCheckout] = useState(false);
  const [requestObject, setRequestObject] = useState<FortRequestObject>({
    command: 'PURCHASE',
    merchant_reference: '',
    amount: '',
    currency: 'jod',
    language: 'en',
    customer_email: '',
    sdk_token: '',
    payment_option: 'visa',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [tokenResponse, setTokenResponse] = useState({});
  const dispatch = useDispatch();
  // const generateCart = async () => {
  //   await dispatch(
  //     AddItemToCart({
  //       ProductId: 4767,
  //       VariationName: '',
  //       Quantity: 1,
  //       CartType: 1,
  //     }),
  //   );

  //   const list = await GetCartItemAPI();
  //   console.log(list);

  //   const bdyReq = {
  //     ShippingAddresssId: 0,
  //     billingAddressId: 0,
  //     NewAddressForm: {
  //       ContactName: '',
  //       Phone: '',
  //       Latitude: null,
  //       Longitude: null,
  //       AddressLine1: '',
  //       AddressLine2: '',
  //       StateOrProvinceId: null,
  //       DistrictId: null,
  //       ZipCode: null,
  //       email: '',
  //     },
  //     UseShippingAddressAsBillingAddress: true,
  //     NewBillingAddressForm: {},
  //     cartTypes: 1,
  //     isPickuped: true,
  //     warehouseId: 9,
  //     AdditionalInfo: [],
  //   };
  //   const ship = await shippingOrder(bdyReq);
  //   console.log(ship);
  // };

  devLog(reqObj, 'Req ..... Obj ...........');

  // The native Amazon Payment Services SDK force-casts every value to String
  // (`requestObject as! Dictionary<String, String>`). Any null/undefined value
  // is bridged to NSNull and crashes with:
  // "Could not cast value of type 'NSNull' to 'NSString'".
  // Coerce every value to a string, mapping null/undefined to "" so that all
  // keys stay present (the SDK expects the fields to exist).
  const sanitizeRequestObject = (obj: Record<string, any>) => {
    const clean: Record<string, string> = {};
    Object.keys(obj).forEach(key => {
      const value = obj[key];
      clean[key] = value === null || value === undefined ? '' : String(value);
    });
    return clean as unknown as FortRequestObject;
  };

  const initializePayFort = async (requestObj?: any) => {
    try {
      setIsLoading(true);

      props.setIsLoading(true);
      if (!requestObj) {
        const deviceId = await getDeviceId();

        const tokenRequest: generateTokenType = {
          CartType: 1,
          device_id: deviceId,
        };

        devLog(tokenRequest, 'TOKEN REQUEST');

        const tokenResponse_: any = await generateSDK_Token(tokenRequest);

        setTokenResponse(tokenResponse_);
        devLog(tokenResponse_, 'TOKEN RESPONSE');

        if (!tokenResponse_?.sdk_token) {
          openSnackBar('Failed to get SDK token', false, true);
          setIsLoading(false);
          return;
        }

        devLog('from hookk');

        setRequestObject(
          sanitizeRequestObject({
            command: tokenResponse_.command,
            merchant_reference: tokenResponse_.merchant_Reference,
            amount: tokenResponse_.amount,
            currency: tokenResponse_.currency,
            language: tokenResponse_.language,
            customer_email: tokenResponse_.customerEmail,
            sdk_token: tokenResponse_.sdk_token,
            merchant_extra: tokenResponse_.merchant_extra,
            merchant_extra1: tokenResponse_.merchant_extra1,
            merchant_extra2: tokenResponse_.merchant_extra2,
            merchant_extra3: tokenResponse_.merchant_extra3,
            merchant_extra4: tokenResponse_.merchant_extra4,
            merchant_extra5: tokenResponse_.merchant_extra5,
          }),
        );

        setShowStandardCheckout(true);
      } else {
        devLog('from parent');

        setRequestObject(
          sanitizeRequestObject({
            command: requestObj.command,
            merchant_reference: requestObj.merchant_Reference,
            amount: requestObj.amount,
            currency: requestObj.currency,
            language: requestObj.language,
            customer_email: requestObj.customerEmail,
            sdk_token: requestObj.sdk_token,
            merchant_extra: requestObj.merchant_extra,
            merchant_extra1: requestObj.merchant_extra1,
            merchant_extra2: requestObj.merchant_extra2,
            merchant_extra3: requestObj.merchant_extra3,
            merchant_extra4: requestObj.merchant_extra4,
            merchant_extra5: requestObj.merchant_extra5,
          }),
        );
        props.setIsLoading(false);

        setShowStandardCheckout(true);
      }
    } catch (err) {
      props.setIsLoading(false);

      devLog('PayFort SDK error:', err);
      openSnackBar('Error initializing payment', false, true);
    } finally {
      setIsLoading(false);
      props.setIsLoading(false);
    }
  };

  const fetchPaymentData = async (requestObj?: any) => {
    try {
      // await generateCart();
      await initializePayFort(requestObj);
    } catch (err) {
      devLog('TOKEN API ERROR: ', err);
      openSnackBar('TOKEN API ERROR', false, true);
    }
  };

  useEffect(() => {
    fetchPaymentData(reqObj);
  }, []);

  const onSuccess = (res: any) => {
    devLog('Payment success:', res);
    setShowStandardCheckout(false);
  };

  const onFailure = (res: any) => {
    devLog('Payment failed:', res);
    setShowStandardCheckout(false);
  };

  const onCancel = (res: any) => {
    devLog('Payment cancelled:', res);
    setShowStandardCheckout(false);
  };

  return {
    showStandardCheckout,
    requestObject,
    isLoading,
    initializePayFort,
    setShowStandardCheckout,
    onSuccess,
    onFailure,
    onCancel,
    fetchPaymentData,
    tokenResponse,
  };
};
