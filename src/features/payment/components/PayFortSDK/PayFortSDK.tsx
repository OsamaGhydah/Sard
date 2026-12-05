import {
  FortRequestObject,
  StandardCheckout,
} from 'rn-amazon-payment-services';
import React from 'react';
import { usePayFortSDK } from '@/features/payment/components/PayFortSDK/usePayFortSDK';
import { devLog } from '@/shared/utils/logger';

type PayFortSDKProps = {
  requestObject?: FortRequestObject;
  successTransactionFunction: Function;
  failedTransactionFunction: Function;
  cancelTransactionFunction: Function;
  setIsLoading?: any;
};

export function PayFortSDK(props?: PayFortSDKProps) {
  const {
    showStandardCheckout,
    requestObject,
    onSuccess,
    onFailure,
    onCancel,
    tokenResponse,
    fetchPaymentData,
  } = usePayFortSDK({ reqObj: props?.requestObject, props: props });

  // {{ uncomment to pass data from stepper }}

  // useEffect(()=>{
  //   fetchPaymentData(props!.requestObject);
  // },[]);

  devLog(requestObject, ' Before Go to SDK ....');

  return (
    <StandardCheckout
      showStandardCheckoutPage={showStandardCheckout}
      environment='TEST'
      requestCode={123455}
      showLoading={true}
      showResponsePage={true}
      requestObject={requestObject}
      onSuccess={(res: any) => {
        props?.successTransactionFunction
          ? props?.successTransactionFunction(res, tokenResponse)
          : onSuccess(res);
      }}
      onFailure={(res: any) => {
        props?.failedTransactionFunction
          ? props?.failedTransactionFunction(res)
          : onFailure(res);
      }}
      onCancel={(res: any) => {
        props?.cancelTransactionFunction
          ? props?.cancelTransactionFunction(res)
          : onCancel(res);
      }}
    />
  );
}
