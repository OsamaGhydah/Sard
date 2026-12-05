import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Text,
  View,
} from 'react-native';
import { useDispatch } from 'react-redux';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import CircleCheckmarkIcon from '@/assets/SVGs/CircleCheckmarkIcon';
import CircleInfoIcon from '@/assets/SVGs/CircleInfoIcon';
import FileIcon from '@/assets/SVGs/FileIcon';
import ShieldIcon from '@/assets/SVGs/ShieldIcon';
import TruckIcon from '@/assets/SVGs/TruckIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { arCultureId, CultureId } from '@/shared/config/env';
import {
  downloadFile,
  getFileExtensionFromBase64,
  openSnackBar,
} from '@/shared/utils/helpers';
import { GeneratePolicyReport } from '@/shared/api/apiInvokerController';
import { GET_ORDER_DETAILS } from '@/shared/store/actions/UserAccountActions';
import useRTLDirection from '@/shared/hooks/useRTL';
import {
  CustomRowView,
  CustomScrollView,
  CustomText,
  Loader,
  PrimaryButton,
} from '@/shared/ui';
import { OrderDetailsSkeleton } from '@/features/payment';
import { useOrderDetailsPolling } from '@/features/payment';
import { createStyles } from '@/features/motor-common/steps/success/components/MotorSuccessPayment/MotorSuccessPayment.styles';

// Same statuses as the shared SuccessPayment (travel / medical).
const PAYMENT_SUCCESS_STATUS = 30;
const PAYMENT_FAILED_STATUS = 35;


type Props = {
  orderId: string;
  /** Journey state, used when the order doesn't echo a vehicle field back. */
  journeyDetails?: Record<string, any>;
};

/** Check icon with the same fade-in + bounce loop as Steps/SuccessStep. */
function AnimatedCheck({ size }: { size: number }) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 300 });
    scale.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 600 }),
        withTiming(0.9, { duration: 400 }),
        withTiming(1, { duration: 400 }),
      ),
      -1,
      true,
    );
  }, [opacity, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <CircleCheckmarkIcon size={size} color={'#1CB3F7'} />
    </Animated.View>
  );
}

const parseJson = (value: any): Record<string, any> => {
  if (value && typeof value === 'object') return value;
  try {
    return value ? JSON.parse(value) : {};
  } catch {
    return {};
  }
};

const pickFirst = (sources: Record<string, any>[], keys: string[]) => {
  for (const source of sources) {
    for (const key of keys) {
      const value = source?.[key];
      if (value != null && String(value).trim() !== '' && String(value) !== 'null') {
        return String(value);
      }
    }
  }
  return undefined;
};

/** Vehicle details in the same JIF key variants the motor steps read. */
const buildVehicleFields = (sources: Record<string, any>[]) => {
  const plateDist = pickFirst(sources, ['platE_DIST', 'PLATE_DIST']);
  const plateNum = pickFirst(sources, ['platE_NUM', 'PLATE_NUM', 'plateNumber']);
  const plate = plateDist && plateNum ? `${plateDist}-${plateNum}` : plateNum;
  const sumInsured = pickFirst(sources, ['SumInsured', 'sumInsured']);

  return [
    { label: 'Plate Number', value: plate, Icon: TruckIcon },
    {
      label: 'Registration Number',
      value: pickFirst(sources, ['registratioN_NUMBER', 'REGISTRATION_NUMBER', 'registrationNumber']),
      Icon: FileIcon,
    },
    {
      label: 'Chassis Number',
      value: pickFirst(sources, ['chasE_NUM', 'CHASE_NUM', 'chassisNumber']),
      Icon: FileIcon,
    },
    {
      label: 'Engine Number',
      value: pickFirst(sources, ['enginE_NUMBER', 'ENGINE_NUMBER', 'engineNumber']),
      Icon: FileIcon,
    },
    {
      label: 'Vehicle Make',
      value: pickFirst(sources, ['vehiclE_CATEGORY', 'VEHICLE_CATEGORY', 'make']),
      Icon: TruckIcon,
    },
    {
      label: 'Vehicle Type',
      value: pickFirst(sources, ['vehiclE_TYPE', 'VEHICLE_TYPE', 'categorY_TYPE', 'CATEGORY_TYPE', 'vehicleType']),
      Icon: TruckIcon,
    },
    {
      label: 'Coverage Type',
      // The motor quick pricing step only offers comprehensive cover.
      value: pickFirst(sources, ['CoverageType', 'coverageType']) ?? 'Comprehensive',
      Icon: ShieldIcon,
    },
    {
      label: 'Sum Insured',
      value: sumInsured ? `${sumInsured} JOD` : undefined,
      Icon: null,
    },
  ];
};

/**
 * Motor / renewal payment result. Same behaviour as the shared SuccessPayment
 * (order polling every 5s, up to 30 tries; success 30, failed 35, then
 * timeout), with the motor design: policy code, vehicle grid and Download
 * Policy inside the card.
 */
export default function MotorSuccessPayment({
  orderId,
  journeyDetails,
}: Props) {
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors, isRTL), [isRTL]);
  const dispatch = useDispatch();
  const [isAttachmentLoading, setIsAttachmentLoading] = useState(false);
  const { orderDetails, isMaxAttemptsReached } = useOrderDetailsPolling({
    orderId,
  });

  const isPaymentReceived = orderDetails?.orderStatus === PAYMENT_SUCCESS_STATUS;
  const isPaymentFailed = orderDetails?.orderStatus === PAYMENT_FAILED_STATUS;
  const isCheckingStatus = !isPaymentReceived && !isMaxAttemptsReached;

  const orderInfo = useMemo(
    () => parseJson(orderDetails?.additionalDetails),
    [orderDetails],
  );
  const itemInfo = useMemo(
    () => parseJson(orderDetails?.orderItems?.[0]?.additionalDetails),
    [orderDetails],
  );

  useEffect(() => {
    if (isPaymentReceived) {
      dispatch({ type: GET_ORDER_DETAILS, payload: orderDetails });
    }
  }, [dispatch, isPaymentReceived, orderDetails]);

  const vehicleFields = useMemo(
    () =>
      buildVehicleFields([
        itemInfo,
        itemInfo?.policyResponse ?? {},
        journeyDetails ?? {},
      ]),
    [itemInfo, journeyDetails],
  );

  // Same report call as the shared SuccessPayment.
  const downloadPolicy = async () => {
    try {
      setIsAttachmentLoading(true);
      const result: any = await GeneratePolicyReport({
        reportcode: orderInfo?.reportcode || orderInfo?.reportCode,
        culture: CultureId == arCultureId ? 'ar-JO' : 'en-US',
        policyid: orderInfo?.PolicyId || orderInfo?.PolicyID,
        policyTypeId: 0,
        outputype: '0',
        applicationId: '0',
        subjectSerial: null,
      });
      const extension: any = getFileExtensionFromBase64(result);
      const fileName = `File_${Date.now()}.${extension}`;
      downloadFile('base64', fileName, extension, '', result, dispatch);
    } catch {
      openSnackBar('An error occurred while downloading the policy', false, true);
    } finally {
      setIsAttachmentLoading(false);
    }
  };

  // First poll still running (or nothing returned yet): skeleton.
  if (!orderDetails) {
    return (
      <View>
        <OrderDetailsSkeleton />
      </View>
    );
  }

  const bannerText = isPaymentFailed
    ? 'Payment failed.'
    : isMaxAttemptsReached
      ? 'Order is being processed. if you have any issue please contact support.'
      : 'We are still confirming your payment with the provider. This may take a few moments.';

  return (
    <View style={styles.root}>
      <CustomScrollView style={styles.scroll}>
        <View style={styles.header}>
          {isPaymentReceived ? (
            <>
              {/* Same icon and size as the shared SuccessPayment, animated. */}
              <View style={styles.checkIcon}>
                <AnimatedCheck
                  size={heightPercentage(10) + widthPercentage(10)}
                />
              </View>
              <TranslatedText style={styles.title}>
                Policy Issued Successfully
              </TranslatedText>
              <CustomText style={styles.policyCode}>
                {orderInfo?.PolicyCode ?? ' - '}
              </CustomText>
            </>
          ) : (
            <>
              <CustomRowView style={styles.orderRow}>
                <TranslatedText style={styles.orderText}>
                  Order Number
                </TranslatedText>
                <CustomText style={styles.orderText}>
                  {` - #${orderDetails?.id ?? ' - '}`}
                </CustomText>
              </CustomRowView>
              <View
                style={[
                  styles.banner,
                  isCheckingStatus ? styles.bannerPending : styles.bannerError,
                ]}
              >
                <CustomRowView style={styles.bannerContent}>
                  {isCheckingStatus ? (
                    <ActivityIndicator
                      size="small"
                      color={Colors.secondary}
                      style={styles.bannerIcon}
                    />
                  ) : (
                    <View style={styles.bannerIcon}>
                      <CircleInfoIcon
                        size={widthPercentage(6)}
                        color={Colors.white}
                      />
                    </View>
                  )}
                  <TranslatedText
                    style={[
                      styles.bannerText,
                      !isCheckingStatus && styles.bannerTextError,
                    ]}
                  >
                    {bannerText}
                  </TranslatedText>
                </CustomRowView>
              </View>
            </>
          )}

          <TranslatedText style={styles.thanksText}>
            Thank you for choosing our motor insurance!
          </TranslatedText>
          {/* Emoji in its own Text: inside the app font it sits below the line. */}
          <CustomRowView style={styles.driveSafeRow}>
            <TranslatedText style={styles.thanksText}>Drive Safe</TranslatedText>
            <Text style={styles.emoji} allowFontScaling={false}>
              🚗
            </Text>
          </CustomRowView>
        </View>

        <View style={styles.card}>
          <CustomRowView style={styles.grid}>
            {vehicleFields.map(({ label, value, Icon }) => (
              <CustomRowView key={label} style={styles.gridItem}>
                <View style={styles.iconBox}>
                  {Icon ? (
                    <Icon size={widthPercentage(4)} color={Colors.primary} />
                  ) : (
                    <Text style={styles.iconText} allowFontScaling={false}>
                      $
                    </Text>
                  )}
                </View>
                <View style={styles.gridTextWrap}>
                  <TranslatedText style={styles.gridLabel}>{label}</TranslatedText>
                  <CustomText style={styles.gridValue} numberOfLines={2}>
                    {value ?? '-'}
                  </CustomText>
                </View>
              </CustomRowView>
            ))}
          </CustomRowView>

          <View style={styles.cardFooter}>
            {isPaymentReceived && (
              // Same button as the shared SuccessPayment.
              <PrimaryButton
                name="Download Policy"
                textStyle={styles.downloadText}
                style={styles.downloadButton}
                onPress={downloadPolicy}
              />
            )}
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
