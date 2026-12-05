import React from 'react';
import { View, Text, ActivityIndicator, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { DirectionConverter } from '@/shared/components/DirectionConverter/DirectionConverter';
import { IconButton, PrimaryButton } from '@/shared/ui';
import ArrowLeft from '@/assets/SVGs/ArrowLeft';
import { Colors } from '@/shared/theme/colors';
import {
  heightPercentage as hp,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';
import { CultureId, arCultureId } from '@/shared/config/env';
import Fonts from '@/shared/theme/typography';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { getSegmentCode, getPolicyId } from '@/features/payment/components/OrderInformation/OrderInformationHelpers';
import styles from '@/features/payment/components/OrderInformation/OrderInformation.styles';

const PAYMENT_SUCCESS_STATUS = 30;

export type OrderInformationProps = {
  orderDetails?: any;
  onBack?: () => void;
  setShow?: (show: boolean) => void;
  OrderSelected?: any;
  /** When true, shows a loading indicator in the pending banner */
  isCheckingStatus?: boolean;
  /** Called when user taps "Back to Home" on success state (e.g. navigate to Home) */
  onBackToHome?: () => void;
};

const OrderInformation = ({
  orderDetails: orderDetailsProp,
  onBack: onBackProp,
  setShow,
  OrderSelected: _OrderSelected,
  isCheckingStatus = false,
  onBackToHome,
}: OrderInformationProps) => {
  const reduxOrderDetails = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.OrderDetails,
  );
  const orderDetails = orderDetailsProp ?? reduxOrderDetails;
  const onBack = onBackProp ?? (() => setShow?.(false));
  /** Show back button only when opened from Order History (no orderDetails passed from screen) */
  const showBackButton = orderDetailsProp == null;

  if (!orderDetails) {
    return null;
  }

  const isPaymentReceived =
    orderDetails?.orderStatus === PAYMENT_SUCCESS_STATUS;
  const orderId = orderDetails?.id ?? orderDetails?.encryptedOrderId ?? '-';
  const name =
    orderDetails?.customerName ??
    orderDetails?.shippingAddress?.contactName ??
    orderDetails?.contactName ??
    '-';
  const mobile =
    orderDetails?.phoneNumber ??
    orderDetails?.shippingAddress?.phone ??
    orderDetails?.phone ??
    '-';
  const paymentMethod = orderDetails?.paymentMethod || '-';
  const orderItems = orderDetails?.orderItems ?? [];
  const subtotal =
    orderDetails?.subtotalString ??
    orderDetails?.orderTotalString ??
    '0.00 USD';
  const segmentCode = getSegmentCode(orderDetails);
  const policyId = getPolicyId(orderDetails);

  const titleText = isPaymentReceived
    ? `Payment Received Order : ${orderId}`
    : `Pending Payment Order : ${orderId}`;

  const textStyle =
    CultureId === arCultureId ? {} : { fontFamily: Fonts.ternary };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.mainHeaderContainer}>
        <View style={styles.headerRow}>
          {showBackButton && (
            <View style={styles.backButton}>
              <DirectionConverter>
                <IconButton
                  onPress={onBack}
                  style={{}}
                  name={
                    <ArrowLeft
                      size={hp(2.3) + wp(2.3)}
                      color={Colors.primary}
                    />
                  }
                />
              </DirectionConverter>
            </View>
          )}
          <Text
            style={[
              !showBackButton ? styles.titleHeaderCenter : styles.titleHeader,
              textStyle,
            ]}
            numberOfLines={2}
          >
            {titleText}
          </Text>
        </View>

        {isPaymentReceived ? (
          <View style={styles.bannerSuccess}>
            <TranslatedText style={[styles.bannerTextSuccess, textStyle]}>
              Your payment has been received successfully.
            </TranslatedText>
          </View>
        ) : (
          <View style={styles.bannerPending}>
            <View style={styles.bannerPendingContent}>
              {isCheckingStatus && (
                <ActivityIndicator
                  size="small"
                  color={Colors.secondary}
                  style={styles.bannerSpinner}
                />
              )}
              <TranslatedText style={[styles.bannerTextPending, textStyle]}>
                We are still confirming your payment with the provider. This may
                take a few moments.
              </TranslatedText>
            </View>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.detailRow}>
            <TranslatedText style={[styles.detailLabel, textStyle]}>
              Name
            </TranslatedText>
            <Text style={[styles.detailValue, textStyle]}>{name}</Text>
          </View>

          <View style={styles.detailRow}>
            <TranslatedText style={[styles.detailLabel, textStyle]}>
              Mobile Number
            </TranslatedText>
            <Text style={[styles.detailValue, textStyle]}>{mobile}</Text>
          </View>

          <View style={styles.detailRow}>
            <TranslatedText style={[styles.detailLabel, textStyle]}>
              Payment Method
            </TranslatedText>
            <Text style={[styles.detailValue, textStyle]}>{paymentMethod}</Text>
          </View>

          {orderItems.length > 0 && (
            <View style={styles.cardSection}>
              <TranslatedText style={[styles.sectionLabel, textStyle]}>
                Product
              </TranslatedText>
              {orderItems.map((item: any, index: number) => (
                <View
                  key={item?.productId ?? item?.id ?? index}
                  style={styles.productRow}
                >
                  <Text
                    style={[styles.productName, textStyle]}
                    numberOfLines={2}
                  >
                    {item?.productName ??
                      orderDetails?.productSerial?.planName ??
                      '-'}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.detailRowLast}>
            <TranslatedText style={[styles.detailLabel, textStyle]}>
              Sub Total
            </TranslatedText>
            <Text style={[styles.detailValue, textStyle]}>{subtotal}</Text>
          </View>

          {!isPaymentReceived && segmentCode != null && (
            <View style={styles.segmentCodeRow}>
              <TranslatedText style={[styles.detailLabel, textStyle]}>
                Segment Code
              </TranslatedText>
              <Text style={[styles.detailValue, textStyle]} selectable>
                {segmentCode}
              </Text>
            </View>
          )}

          {isPaymentReceived && policyId != null && (
            <View style={styles.policyIdRow}>
              <TranslatedText style={[styles.detailLabel, textStyle]}>
                Policy ID
              </TranslatedText>
              <Text style={[styles.detailValue, textStyle]} selectable>
                {policyId}
              </Text>
            </View>
          )}
        </View>

        {isPaymentReceived && onBackToHome != null && (
          <View style={styles.backToHomeContainer}>
            <PrimaryButton
              name="Back To Home"
              onPress={onBackToHome}
            />
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default OrderInformation;
