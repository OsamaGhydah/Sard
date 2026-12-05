import React, { useMemo, useState } from 'react';
import { View, Text } from 'react-native';
import { CustomRowView, PrimaryButton } from '@/shared/ui';
import { widthPercentage } from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import ShieldIcon from '@/assets/SVGs/ShieldIcon';
import CircleInfoOutlined from '@/assets/SVGs/CircleInfoOutlined';
import {
  createStyles,
  type MedicalQuotationStyles,
} from '@/features/medical-mednet/steps/quotation/MedicalQuotationStep.styles';
import { MedicalStepProps } from '@/features/medical-mednet/types';
import { useMedicalQuotationStep } from '@/features/medical-mednet/steps/quotation/useMedicalQuotationStep';
import { PayFortSDK } from '@/features/payment';
import { Routes } from '@/shared/navigation/routes';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { openSnackBar } from '@/shared/utils/helpers';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { sharedStyles } from '@/features/medical-mednet/shared.styles';
import { devLog } from '@/shared/utils/logger';

const COVERAGE_LIST = [
  'Benefits outside the hospital',
  'Benefits inside the hospital',
  'Large approved medical network',
  '24/7 hotline support',
  'Quality of treatment',
  'A wide selection of consultants and specialists',
];

export default function MedicalQuotationStep(
  props: MedicalStepProps & { ProductId?: number },
) {
  const {
    quotationNumber,
    totalPremium,
    planType,
    memberCount,
    prepareForPayment,
    paymentBlockMessage,
    onBack,
  } = useMedicalQuotationStep({ props });
  const styles = useMemo(
    () => createStyles(Colors) as MedicalQuotationStyles,
    [],
  );
  const navigation = useNavigation<any>();
  const [showPayment, setShowPayment] = useState(false);
  const [isPaymentDisabled, setIsPaymentDisabled] = useState(false);
  const isRTL = useRTLDirection();
  const paymentDisabled = isPaymentDisabled || !!paymentBlockMessage;

  const SHIELD_Q = widthPercentage(5.5);
  const safeMemberCount =
    memberCount == null || Number.isNaN(Number(memberCount))
      ? '—'
      : String(memberCount);
  const safePlanType = planType ? String(planType) : '—';

  return (
    <View style={[styles.root , sharedStyles.mainBottomPadding]}>
      <View style={styles.card}>
        <View style={styles.quotationInner}>
          <CustomRowView>
            <TranslatedText style={styles.quotationRef}>Quotation </TranslatedText>
            <Text style={styles.quotationRef}>{quotationNumber}</Text>
          </CustomRowView>
          <CustomRowView>
            <TranslatedText style={styles.price}>JOD </TranslatedText>
            <Text style={styles.price}>{totalPremium}</Text>
          </CustomRowView>
          <CustomRowView style={styles.insuranceBadge}>
            <ShieldIcon size={SHIELD_Q} color={Colors.primary} />
            <TranslatedText style={styles.insuranceBadgeText}>
              Medical Insurance
            </TranslatedText>
          </CustomRowView>
        </View>
      </View>

      <View style={styles.card}>
        <TranslatedText style={styles.sectionTitle}>Trip Details</TranslatedText>
        <CustomRowView style={styles.tripRow}>
          <CustomRowView style={styles.tripCol}>
            <View style={styles.iconTile}>
              <CircleInfoOutlined size={18} color={Colors.primary} />
            </View>
            <View style={styles.tripTextCol}>
              <TranslatedText style={styles.tripLabel}>
                Insured People
              </TranslatedText>
              <Text
                style={[
                  styles.tripValue,
                  isRTL && (styles as any).tripValueRTL,
                ]}
              >
                {safeMemberCount}
              </Text>
            </View>
          </CustomRowView>

          <View style={styles.tripDivider} />

          <CustomRowView style={styles.tripCol}>
            <View style={styles.iconTile}>
              <ShieldIcon size={18} color={Colors.primary} />
            </View>
            <View style={styles.tripTextCol}>
              <TranslatedText style={styles.tripLabel}>Plan Type</TranslatedText>
              <Text
                style={[
                  styles.tripValue,
                  isRTL && (styles as any).tripValueRTL,
                ]}
                numberOfLines={2}
              >
                {safePlanType}
              </Text>
            </View>
          </CustomRowView>
        </CustomRowView>
      </View>

      <View style={styles.card}>
        <TranslatedText style={styles.sectionTitle}>
          Coverage Includes
        </TranslatedText>
        <View style={styles.coverageList}>
          {COVERAGE_LIST.map((item, i) => (
            <View
              key={i}
              style={[
                styles.coverageRow,
                i === COVERAGE_LIST.length - 1 && styles.coverageRowLast,
              ]}
            >
              <View style={styles.checkTile}>
                <Text style={styles.checkMark}>✓</Text>
              </View>
              <TranslatedText style={styles.coverageItemText}>
                {item}
              </TranslatedText>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          name="Buy Now"
          style={styles.buyBtn}
          disabled={paymentDisabled}
          onPress={async () => {
            if (paymentDisabled) {
              if (paymentBlockMessage) openSnackBar(paymentBlockMessage, false, true);
              return;
            }
            setIsPaymentDisabled(true);
            const ok = await prepareForPayment();
            if (!ok) {
              setIsPaymentDisabled(false);
              return;
            }
            setShowPayment(true);
          }}
        />
        <PrimaryButton
          name="Back"
          textStyle={styles.backBtnText}
          style={styles.backBtn}
          onPress={onBack}
        />
      </View>

      {!!paymentBlockMessage && (
        <View style={styles.paymentBlockContainer}>
          <Text style={styles.paymentBlockText}>{paymentBlockMessage}</Text>
        </View>
      )}

      {showPayment && (
        <PayFortSDK
          setIsLoading={props.setIsLoading}
          successTransactionFunction={(res: any, tokenResponse: any) => {
            devLog(res, 'Medical Payment Success Res');
            const orderId = tokenResponse?.orderId;
            setShowPayment(false);
            setIsPaymentDisabled(false);
            props.setAdditionalDetails?.((prev: any) => ({
              ...(prev ?? {}),
              paymentOrderId: orderId,
            }));
            props?.continueFunc?.();
          }}
          failedTransactionFunction={(res: any) => {
            devLog(res, 'Medical Payment Failed Res');
            setShowPayment(false);
            setIsPaymentDisabled(false);
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: Routes.FailedPaymentScreen }],
              }),
            );
          }}
          cancelTransactionFunction={(res: any) => {
            devLog(res, 'Medical Payment Canceled Res');
            setShowPayment(false);
            setIsPaymentDisabled(false);
            openSnackBar('Payment Canceled', false, false);
          }}
        />
      )}
    </View>
  );
}
