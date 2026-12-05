import React, { useCallback, useEffect, useState } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import {
  CustomFlippedView,
  CustomRowView,
  CustomScrollView,
  Loader,
} from '@/shared/ui';
import { headerSize, insideMargin, mainpadding } from '@/shared/theme/globalStyles';
import { Colors } from '@/shared/theme/colors';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import ArrowLeft from '@/assets/SVGs/ArrowLeft';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import QuickPricingStep from '@/features/kyc/steps/quick-pricing/QuickPricingStep';
import StepHeader from '@/shared/ui/StepHeader/StepHeader';
import InfoBanner from '@/shared/ui/InfoBanner/InfoBanner';
import { useDispatch } from 'react-redux';
import KYCProcessingView from '@/features/kyc/components/KYCProcessingView/KYCProcessingView';
import KYCResultView from '@/features/kyc/components/KYCResultView/KYCResultView';
import { NewMotorQuotation } from '@/features/motor-new';
import { removeForm } from '@/shared/forms/store/FormBuilderActions';
import { useFocusEffect } from '@react-navigation/native';
import IDCardDetailsStepper from '@/features/kyc/steps/id-card-details/IDCardDetailsStepper';
import UploadDocumentStep from '@/features/kyc/steps/upload-document/UploadDocumentStep';
import {
  deactivateAllCartsApi,
  getCartByCartId,
  reactivateCartApi,
  updateCartInfoApi,
} from '@/shared/api/cart.api';
import { LoadQuotation } from '@/features/kyc/api/kyc.api';
import { PayFortSDK } from '@/features/payment';
import { FaildPayment } from '@/features/payment';
import { RenewalSuccessStep } from '@/features/motor-common';
import { ensureShippingAddress } from '@/features/motor-common';
import { CartType, newProductId } from '@/shared/config/env';
import { openSnackBar } from '@/shared/utils/helpers';
import { devLog } from '@/shared/utils/logger';

// Terminal states after payment, outside the visible step count.
const SUCCESS_STEP = 4;
const FAILURE_STEP = 5;

type Props = NativeStackScreenProps<any>;

// Cart fields like referenceId/additionalDetails arrive as JSON strings.
const parseJson = (value?: string): any => {
  try {
    return value ? JSON.parse(value) : undefined;
  } catch {
    return undefined;
  }
};

type KycGateStatus =
  | 'loading'
  | 'approved'
  | 'rejected'
  | 'pending'
  | 'error';

// Cart referenceId carries the claim decision, e.g.
// {"RetriveQuotationId":"","JOClaimId":"","JoClaimStatus":"APPROVED"}.
// APPROVED continues, REJECTED blocks, anything else (empty/missing) is pending.
const resolveKycStatus = (reference: any): KycGateStatus => {
  const status = String(reference?.JoClaimStatus ?? '').toUpperCase();
  if (status === 'APPROVED') return 'approved';
  if (status === 'REJECTED') return 'rejected';
  return 'pending';
};

export default function NewKYCScreen({ navigation, route }: Props) {
  const headerConfg: any = {
    hideBackButton: true,
    headerSectionsContainer: {
      backgroundColor: Colors.white,
    },
    hideScreenTitle: true,
    hideBackgroundImage: true,
    headerText: 'Motor Journey',
    leftComponent: (
      <View style={{ justifyContent: 'center', width: '100%', height: '100%' }}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[
            { flexDirection: 'row', alignItems: 'center' },
            { justifyContent: 'flex-start' },
          ]}
        >
          <CustomRowView>
            <CustomFlippedView>
              <ArrowLeft
                size={heightPercentage(2.3) + widthPercentage(2.3)}
                color={Colors.primary}
              />
            </CustomFlippedView>
            <TranslatedText
              style={{
                color: Colors.primary,
                fontSize: headerSize * 1.2,
                marginHorizontal: insideMargin,
              }}
            >
              Motor Journey
            </TranslatedText>
          </CustomRowView>
        </TouchableOpacity>
      </View>
    ),

    rightComponent: (
      <CustomRowView
        style={{
          alignItems: 'center',
          width: '100%',
          height: '100%',
          justifyContent: 'flex-end',
        }}
      >
        <Image
          source={require('@/assets/images/979e423affbbb904f71bae53dfb9adebf14104ee(1).png')}
          style={{
            width: widthPercentage(25),
            height: widthPercentage(20),
            resizeMode: 'contain',
          }}
        />
      </CustomRowView>
    ),
  };

  const dispatch = useDispatch();
  const [activeStep, setActiveStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [stepDesc, setStepDesc] = useState(
    'Please select your preferred method to enter your personal information.',
  );

  const [additionalDetails, setAdditionalDetails] = useState<
    NewMotorQuotation | any
  >({});

  const [kycStatus, setKycStatus] = useState<KycGateStatus>('loading');
  const [loadingPhase, setLoadingPhase] = useState(0);
  // Cart's original additionalDetails JSON, sent back unchanged on update.
  const [cartAdditionalInfo, setCartAdditionalInfo] = useState<string>();
  // Cart's referenceId exactly as returned (the status check reads it);
  // update-cart-info needs it back unchanged.
  const [cartReferenceId, setCartReferenceId] = useState<string>();
  const [showPayment, setShowPayment] = useState(false);
  const [paymentAttempt, setPaymentAttempt] = useState(0);
  const [isPaymentDisabled, setIsPaymentDisabled] = useState(false);

  const loadKycData = useCallback(async () => {
    setKycStatus('loading');
    setLoadingPhase(0);
    try {
      // deep-linked cart: make it the only active cart before loading it
      await deactivateAllCartsApi();
      await reactivateCartApi(route.params?.cartId);
      const cart: any = await getCartByCartId(route.params?.cartId);
      const cartDetails = parseJson(cart?.items?.[0]?.additionalDetails);
      setCartAdditionalInfo(cart?.items?.[0]?.additionalDetails);

      setLoadingPhase(1);
      setCartReferenceId(cart?.referenceId);
      const reference = parseJson(cart?.referenceId);
      const quotationId =
        cartDetails?.quotationResponse?.GeneralQuotation?.DocumentID;
      const quotation = quotationId
        ? await LoadQuotation({ QuotationID: quotationId })
        : undefined;

      setAdditionalDetails((prev: any) => ({
        ...prev,
        ...cartDetails,
        ...(quotation && { quotationResponse: quotation }),
        // The cart's coupon decides: when set, the discount is already applied
        // (Results shows it locked, no second apply); when empty, any coupon
        // saved in the cart details is stale.
        appliedCoupon: cart?.couponCode || undefined,
      }));
      setKycStatus(resolveKycStatus(reference));
    } catch (error) {
      devLog('Error loading KYC data:', error);
      setKycStatus('error');
    }
  }, [route.params?.cartId]);

  useEffect(() => {
    loadKycData();
  }, []);

  // Buy Now, same as the other journeys: set the cart to the final premium
  // (after any coupon), make sure it has a shipping address, then open PayFort.
  const onBuyNow = useCallback(async () => {
    if (isPaymentDisabled) return;

    const quotation =
      additionalDetails?.GeneralQuotation ??
      additionalDetails?.quotationResponse?.GeneralQuotation;
    const netPremium = Number(quotation?.NetPremium);
    const cartId = route.params?.cartId;

    if (!cartId || !Number.isFinite(netPremium) || netPremium <= 0) {
      openSnackBar('Quotation details are missing. Please try again.', false, true);
      return;
    }

    setIsPaymentDisabled(true);
    setIsLoading(true);
    try {
      await updateCartInfoApi({
        cartId,
        // Same product the motor journey added the cart with (the deep link
        // carries no ProductId).
        productId: newProductId.newMotor,
        quantity: netPremium * 1000,
        cartType: CartType,
        ReferenceId: cartReferenceId,
        // Original cart data + this journey's updates (coupon quotation, KYC);
        // selected files are left out (base64 content is huge).
        AdditionalInfo: JSON.stringify({
          ...parseJson(cartAdditionalInfo),
          ...(({ kycDocuments: _files, ...journeyData }: any) => journeyData)(
            additionalDetails ?? {},
          ),
        }),
      });
      // The payment widget rejects a cart without a shipping address.
      await ensureShippingAddress();

      // fresh SDK instance per attempt (it only fetches a token on mount)
      setPaymentAttempt(prev => prev + 1);
      setShowPayment(true);
    } catch (error) {
      devLog('KYC checkout preparation error', error);
      openSnackBar('Something went wrong. Please try again.', false, true);
    } finally {
      // PayFortSDK doesn't call back when its token request fails, so the
      // button must not stay disabled waiting for it.
      setIsPaymentDisabled(false);
      setIsLoading(false);
    }
  }, [
    additionalDetails,
    cartAdditionalInfo,
    cartReferenceId,
    isPaymentDisabled,
    route.params?.cartId,
  ]);

  useFocusEffect(
    useCallback(() => {
      return () => {
        const forms = [
          'TripDetailsForm',
          'TripDetails2Form',
          'PersonalInformationForm',
          'ContactInformationForm',
        ];
        forms.forEach(formkey => dispatch(removeForm(formkey)));
      };
    }, []),
  );

  const renderStepCB = useCallback(() => {
    switch (activeStep) {
      case 1:
        return (
          <IDCardDetailsStepper
            additionalDetails={additionalDetails}
            setAdditionalDetails={setAdditionalDetails}
            setIsLoading={setIsLoading}
            continueFunc={() => {
              setActiveStep(prev => {
                if (prev < stepsData.length) return prev + 1;
                return prev;
              });
            }}
            backFunc={() => {
              setActiveStep(prev => {
                if (prev >= 2) return prev - 1;
                return prev;
              });
            }}
            ProductId={route.params!.ProductId}
            setStepDesciption={setStepDesc}
            fromMotor
          />
        );

      case 2:
        return (
          <UploadDocumentStep
            additionalDetails={additionalDetails}
            setAdditionalDetails={setAdditionalDetails}
            setIsLoading={setIsLoading}
            backFunc={() => {
              setActiveStep(prev => {
                if (prev >= 2) return prev - 1;
                return prev;
              });
            }}
            setStepDesciption={setStepDesc}
            ProductId={route.params!.ProductId}
            continueFunc={() => {
              setActiveStep(prev => {
                if (prev < stepsData.length) return prev + 1;
                return prev;
              });
            }}
          />
        );
      case 3:
        return (
          <QuickPricingStep
            additionalDetails={additionalDetails}
            setAdditionalDetails={setAdditionalDetails}
            setIsLoading={setIsLoading}
            cartId={route.params?.cartId}
            continueLabel="Buy Now"
            backFunc={() => {
              setActiveStep(prev => {
                if (prev >= 2) return prev - 1;
                return prev;
              });
            }}
            continueFunc={onBuyNow}
            setStepDesciption={setStepDesc}
          />
        );
      case SUCCESS_STEP:
        return (
          <RenewalSuccessStep
            {...({} as any)}
            additionalDetails={additionalDetails}
            onBackToHome={() => navigation.popToTop()}
          />
        );
      case FAILURE_STEP:
        return (
          <FaildPayment
            onBtnPress={() => navigation.popToTop()}
            failMessage="Payment Faild"
            textButton="Back To Home"
            subFailMessage="An error occurred in the payment process, please contact your administrator."
          />
        );
      default:
        return null;
    }
  }, [activeStep, additionalDetails, onBuyNow, route.params, setStepDesc]);

  const stepsData = [
    {
      title: 'KYC Form',
      desc: 'Please select your preferred method to enter your personal information.',
    },
    {
      title: 'KYC Form',
      desc: 'Upload the required documents to complete your insurance Application.',
      infoDesc: '',
    },
    {
      title: 'Results',
      desc: '',
      infoDesc:
        "This is a final premium based on details you have provided and the results of you vehicle's physical assessment results.",
    },
  ];

  return (
    <CustomLayout {...headerConfg}>
      {kycStatus === 'loading' ? (
        <View style={{ flex: 1, paddingInline: mainpadding }}>
          <KYCProcessingView phase={loadingPhase} />
        </View>
      ) : kycStatus === 'rejected' ||
        kycStatus === 'pending' ||
        kycStatus === 'error' ? (
        <CustomScrollView style={{ paddingInline: mainpadding }}>
          <KYCResultView
            variant={kycStatus}
            onPrimary={() => navigation.popToTop()}
            onRetry={loadKycData}
          />
        </CustomScrollView>
      ) : activeStep === SUCCESS_STEP || activeStep === FAILURE_STEP ? (
        // Terminal payment states: no step header, no way back into the steps.
        renderStepCB()
      ) : (
        <CustomScrollView
          key={activeStep}
          style={{ paddingInline: mainpadding }}
        >
          <StepHeader
            step={activeStep}
            title={stepsData[activeStep - 1].title}
            totalSteps={stepsData.length}
            desc={stepDesc}
          />
          {stepsData[activeStep - 1].infoDesc && (
            <InfoBanner
              description={stepsData[activeStep - 1].infoDesc || ''}
            />
          )}
          {renderStepCB()}
        </CustomScrollView>
      )}

      {showPayment && (
        <PayFortSDK
          key={paymentAttempt}
          setIsLoading={setIsLoading}
          successTransactionFunction={(_res: any, tokenResponse: any) => {
            const orderId = tokenResponse?.orderId;
            setShowPayment(false);
            setAdditionalDetails((prev: any) => ({
              ...prev,
              paymentOrderId: orderId ? String(orderId) : undefined,
            }));
            setActiveStep(SUCCESS_STEP);
          }}
          failedTransactionFunction={() => {
            setShowPayment(false);
            setActiveStep(FAILURE_STEP);
          }}
          cancelTransactionFunction={() => {
            setShowPayment(false);
            openSnackBar('Payment Canceled', false, false);
          }}
        />
      )}

      {isLoading && (
        <View
          style={[
            StyleSheet.absoluteFill,
            { alignItems: 'center', justifyContent: 'center' },
          ]}
        >
          <Loader loading={isLoading} opacity={0.5} />
        </View>
      )}
    </CustomLayout>
  );
}
