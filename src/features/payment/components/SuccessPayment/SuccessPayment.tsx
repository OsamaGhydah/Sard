import CircleCheckmarkIcon from '@/assets/SVGs/CircleCheckmarkIcon';
import { PolicyDetails } from '@/features/policies';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import {
  arCultureId,
  CultureId,
  medicalReportCode,
  mednetMedicalReportCode,
} from '@/shared/config/env';
import { outsideMargin } from '@/shared/theme/globalStyles';
import { useNavigation } from '@react-navigation/native';
import { CustomRowView, CustomScrollView, CustomText, Loader, PrimaryButton } from '@/shared/ui';
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

import { useDispatch } from 'react-redux';
import { GET_ORDER_DETAILS } from '@/shared/store/actions/UserAccountActions';
import Fonts from '@/shared/theme/typography';
import { OrderDetailsSkeleton } from '@/features/payment/components/OrderDetails/components/OrderDetailsSkeleton/OrderDetailsSkeleton';
import { useOrderDetailsPolling } from '@/features/payment/components/OrderDetails/useOrderDetailsPolling';
import { createStyles } from '@/features/payment/components/SuccessPayment/SuccessPayment.styles';
import CircleInfoIcon from '@/assets/SVGs/CircleInfoIcon';
import useRTLDirection from '@/shared/hooks/useRTL';
import { GeneratePolicyReport } from '@/shared/api/apiInvokerController';
import {
  downloadFile,
  getFileExtensionFromBase64,
  openSnackBar,
} from '@/shared/utils/helpers';
const PAYMENT_SUCCESS_STATUS = 30;
const PAYMENT_FAILED_STATUS = 35;

type PropsType = {
  orderId: string;
  desc1: string;
  desc2: string;
  detailsList: any[];
  onPress?: () => void;
};

const SuccessPayment = (props: PropsType) => {
  const navigate: any = useNavigation();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors, isRTL), [Colors]);

  const [isAttachmentLoading, setIsAttachmentLoading] = useState(false);

  const dispatch = useDispatch();

  const orderId = props?.orderId;

  const { orderDetails, isLoading, isMaxAttemptsReached } =
    useOrderDetailsPolling({ orderId });

  const [additionalDetails, setAdditionalDetails] = useState<any>(null);

  const applicationId =
    (additionalDetails?.reportCode == mednetMedicalReportCode || additionalDetails?.reportCode == medicalReportCode ) ? '10' : '0';

  useEffect(() => {
    if (orderDetails?.orderStatus === PAYMENT_SUCCESS_STATUS) {
      dispatch({ type: GET_ORDER_DETAILS, payload: orderDetails });
      const additionalInfo = JSON.parse(
        orderDetails?.additionalDetails ?? '{}',
      );
      setAdditionalDetails(additionalInfo);
      // dispatch(GetOrderHistory(orderId));
    }
  }, [orderDetails, orderId, dispatch]);

  const showTimeoutMessage =
    !isLoading &&
    isMaxAttemptsReached &&
    orderDetails?.orderStatus !== PAYMENT_SUCCESS_STATUS;

  const showFailedMessage =
    !isLoading &&
    isMaxAttemptsReached &&
    orderDetails?.orderStatus === PAYMENT_FAILED_STATUS;

  const showOrderDetails = orderDetails != null;

  if (isLoading && !orderDetails) {
    return (
      <View>
        <OrderDetailsSkeleton />
      </View>
    );
  }

  if (showOrderDetails) {
    const isCheckingStatus =
      orderDetails?.orderStatus !== PAYMENT_SUCCESS_STATUS &&
      !isMaxAttemptsReached;

    const isPaymentReceived =
      orderDetails?.orderStatus === PAYMENT_SUCCESS_STATUS;

    const textStyle =
      CultureId === arCultureId ? {} : { fontFamily: Fonts.ternary };

    const downloadPolicy = async () => {
      try {
        setIsAttachmentLoading(true);
        const result: any = await GeneratePolicyReport({
          reportcode:
            additionalDetails?.reportcode || additionalDetails?.reportCode,
          culture: CultureId == arCultureId ? 'ar-JO' : 'en-US',
          policyid: additionalDetails?.PolicyId || additionalDetails.PolicyID,
          policyTypeId: additionalDetails?.tripDetails?.coverageType || 0,
          outputype: '0',
          applicationId: applicationId,
          subjectSerial: null,
        });
        const extension: any = getFileExtensionFromBase64(result);
        const fileName = `File_${Date.now()}.${extension}`;
        downloadFile('base64', fileName, extension, '', result, dispatch);
      } catch (err) {
        openSnackBar(
          'An error occurred while downloading the policy',
          false,
          true,
        );
      } finally {
        setIsAttachmentLoading(false);
      }
    };

    return (
      <View style={{}}>
        <CustomScrollView style={styles.mainContainer}>
          <View style={styles.container}>
            <View
              style={{
                alignItems: 'center',
              }}
            >
              {isPaymentReceived ? (
                <>
                  <View style={styles.headerContainer}>
                    <CircleCheckmarkIcon
                      size={heightPercentage(10) + widthPercentage(10)}
                      color={'#1CB3F7'}
                    />
                  </View>

                  <View>
                    <TranslatedText style={styles.policyHeaderText}>
                      Policy Issued Successfully
                    </TranslatedText>
                  </View>

                  <View>
                    <Text style={styles.orderText}>
                      {additionalDetails?.PolicyCode ?? ' - '}
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  <CustomRowView style={styles.headerContainer}>
                    <TranslatedText style={styles.orderText}>
                      Order Number
                    </TranslatedText>
                    <CustomText style={styles.orderText}>{' - '}</CustomText>
                    <CustomText style={styles.orderText}>
                      #{orderDetails?.id ?? ' - '}
                    </CustomText>
                  </CustomRowView>
                  <View
                    style={[
                      styles.bannerPending,
                      showTimeoutMessage
                        ? styles.timeOutColor
                        : styles.pendingColor,
                    ]}
                  >
                    <CustomRowView style={styles.bannerPendingContent}>
                      {isCheckingStatus ? (
                        <ActivityIndicator
                          size="small"
                          color={Colors.secondary}
                          style={styles.bannerSpinner}
                        />
                      ) : (
                        <View
                          style={{
                            marginRight: isRTL ? 0 : outsideMargin,
                            marginLeft: isRTL ? outsideMargin : 0,
                          }}
                        >
                          <CircleInfoIcon
                            size={widthPercentage(6)}
                            color={Colors.white}
                          />
                        </View>
                      )}
                      <TranslatedText
                        style={[
                          styles.bannerTextPending,
                          textStyle,
                          {
                            color: showTimeoutMessage
                              ? Colors.white
                              : Colors.black,
                          },
                        ]}
                      >
                        {showTimeoutMessage
                          ? 'Order is being processed. if you have any issue please contact support.'
                          : showFailedMessage
                            ? 'Payment failed.'
                            : 'We are still confirming your payment with the provider. This may take a few moments.'}
                      </TranslatedText>
                    </CustomRowView>
                  </View>
                </>
              )}
              <CustomRowView>
                <TranslatedText style={styles.desc1Text}>
                  {props?.desc1 ?? 'Thank you for trusting us.'}
                </TranslatedText>
              </CustomRowView>

              <CustomRowView>
                <TranslatedText style={styles.desc2Text}>
                  {props?.desc2 ?? 'Enjoy!'}
                </TranslatedText>
              </CustomRowView>
            </View>
            <PolicyDetails
              detailsObj={orderDetails?.orderItems[0]}
              fields={props?.detailsList}
            />
            <View style={styles.footerContainer}>
              {isPaymentReceived && (
                <PrimaryButton
                  name="Download Policy"
                  textStyle={styles.downloadButtonText}
                  style={styles.downloadButton}
                  onPress={downloadPolicy}
                />
              )}
              {/* <PrimaryButton
                name="Start New Quote"
                textStyle={styles.newQuoteText}
                style={styles.newQuoteButton}
                onPress={props?.onPress ?? (() => { })}
              /> */}
            </View>
          </View>
        </CustomScrollView>
        <Loader
          loading={isAttachmentLoading}
          color={Colors.primary}
          opacity={0.3}
        />
      </View>
    );
  }
  return (
    <View>
      <OrderDetailsSkeleton />
    </View>
  );
};

export default SuccessPayment;
