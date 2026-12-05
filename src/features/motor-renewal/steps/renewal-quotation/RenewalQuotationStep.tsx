import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { Checkbox, CustomRowView, PrimaryButton } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { PayFortSDK } from '@/features/payment';
import { Colors } from '@/shared/theme/colors';
import { widthPercentage } from '@/shared/utils/dimensions';
import { openSnackBar } from '@/shared/utils/helpers';
import useRTLDirection from '@/shared/hooks/useRTL';
import ShieldCheckIcon from '@/assets/SVGs/ShieldCheckIcon';
import { MotorCoverageIncludesList } from '@/features/motor-new';
import { MotorRenewalStepProps } from '@/features/motor-common';
import { useRenewalQuotationStep } from '@/features/motor-renewal/steps/renewal-quotation/useRenewalQuotationStep';
import { createStyles } from '@/features/motor-renewal/steps/renewal-quotation/RenewalQuotationStep.styles';

export default function RenewalQuotationStep(props: MotorRenewalStepProps) {
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(isRTL), [isRTL]);

  const {
    quotationNumber,
    currencyCode,
    premium,
    quotationDocumentId,
    onQuotationChanged,
    isPaymentDisabled,
    showPayment,
    setShowPayment,
    onBuyNow,
    resetPayment,
    couponCode,
    setCouponCode,
    isCouponApplied,
    onApplyCoupon,
    onBack,
  } = useRenewalQuotationStep(props);

  // "Get exclusive offers": kept in additionalDetails so the cart update
  // sends it to the backend (receivePromotions).
  const wantsOffers = props.additionalDetails.receivePromotions ?? true;
  const setWantsOffers = (value: boolean) =>
    props.setAdditionalDetails(prev => ({ ...prev, receivePromotions: value }));
  const [paymentAttempt, setPaymentAttempt] = useState(0);

  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <CustomRowView style={styles.coverageBadge}>
          <ShieldCheckIcon size={widthPercentage(4.5)} color={Colors.primary} />
          <TranslatedText style={styles.coverageBadgeText}>
            Comprehensive Coverage
          </TranslatedText>
        </CustomRowView>

        <Text style={styles.quotationRef}>{quotationNumber}</Text>
        <Text style={styles.price}>
          {currencyCode} {premium}
        </Text>
        <TranslatedText style={styles.priceCaption}>Premium</TranslatedText>
      </View>

      <View style={styles.card}>
        <TranslatedText style={styles.sectionTitle}>
          Save on Your Premium
        </TranslatedText>
        {/* TEMP: discount code hidden until the coupon issue is fixed.
        <TranslatedText style={styles.discountLabel}>
          Have a Discount Code?
        </TranslatedText>
        <TextInput
          style={[styles.promoInput, isCouponApplied && { opacity: 0.6 }]}
          value={couponCode}
          onChangeText={setCouponCode}
          editable={!isCouponApplied}
          placeholder="Enter promo code"
          placeholderTextColor="#9CA3AF"
          autoCapitalize="characters"
        />
        */}

        <View style={styles.offersBox}>
          <Checkbox
            inputName="renewalExclusiveOffers"
            title="Get exclusive offers"
            checked={wantsOffers}
            textSize={widthPercentage(3.2)}
            onPress={(value: boolean) => setWantsOffers(value)}
          />
          <TranslatedText style={styles.offersText}>
            Subscribe to receive future promo codes and special deals
          </TranslatedText>
        </View>

        {/* TEMP: discount code hidden until the coupon issue is fixed.
        <PrimaryButton
          name={isCouponApplied ? 'Discount Applied' : 'Apply Discount'}
          style={[styles.primaryBtn, isCouponApplied && { opacity: 0.6 }]}
          disabled={isCouponApplied || !couponCode.trim()}
          onPress={onApplyCoupon}
        />
        */}
      </View>

      {/*
        Reuses the motor journey's covers component: it loads the current
        covers (83), lists the available ones in its modal (89), inserts (90)
        or deletes (84) a cover, then re-runs 45 + 91 and hands the recalculated
        quotation back through onQuotationChanged.
      */}
      <View style={styles.card}>
        <MotorCoverageIncludesList
          // Remount after a coupon so covers (83) reload with discounted prices.
          key={isCouponApplied ? 'coupon-applied' : 'no-coupon'}
          policyId={quotationDocumentId}
          setIsLoading={props.setIsLoading}
          additionalDetails={props.additionalDetails.quotationResponse}
          onQuotationChanged={onQuotationChanged}
        />
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          name="Buy Now"
          style={styles.primaryBtn}
          disabled={isPaymentDisabled}
          onPress={async () => {
            const ok = await onBuyNow();
            if (!ok) return;
            // fresh SDK instance per attempt (it only fetches a token on mount)
            setPaymentAttempt(prev => prev + 1);
            setShowPayment(true);
          }}
        />
        <PrimaryButton
          name="Back"
          style={styles.secondaryBtn}
          textStyle={styles.secondaryBtnText}
          onPress={onBack}
        />
      </View>

      {showPayment && (
        <PayFortSDK
          key={paymentAttempt}
          setIsLoading={props.setIsLoading}
          successTransactionFunction={(_res: any, tokenResponse: any) => {
            const orderId = tokenResponse?.orderId;
            resetPayment();
            props.setAdditionalDetails(prev => ({
              ...prev,
              paymentOrderId: orderId ? String(orderId) : undefined,
            }));
            props.continueFunc();
          }}
          failedTransactionFunction={() => {
            resetPayment();
            props.failedPaymentFunc();
          }}
          cancelTransactionFunction={() => {
            resetPayment();
            openSnackBar('Payment Canceled', false, false);
          }}
        />
      )}
    </View>
  );
}
