import React, { useEffect, useMemo, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CustomColumnView, CustomRowView, PrimaryButton } from '@/shared/ui';
import { globalPlaceholderColor } from '@/shared/theme/globalStyles';
import { widthPercentage } from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import { createStyles } from '@/features/kyc/steps/quick-pricing/QuickPricingStep.styles';
import ShieldIcon from '@/assets/SVGs/ShieldIcon';
import Checkedbox from '@/assets/SVGs/Checkedbox';
import Uncheckedbox from '@/assets/SVGs/Uncheckedbox';
import { MotorCoverageIncludesList } from '@/features/motor-new';
import { BaseStepProps } from '@/features/kyc/types';
import useRTLDirection from '@/shared/hooks/useRTL';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { ApplyCoupon } from '@/shared/api/apiInvokerController';
import { openSnackBar } from '@/shared/utils/helpers';
import {
  calculateRenewalQuotation,
  getStatusReason,
  insertDocumentDiscount,
  isSuccessStatus,
  loadRenewalQuotation,
} from '@/features/motor-common';
import { devLog } from '@/shared/utils/logger';

interface StepProps extends BaseStepProps {
  backFunc: () => void;
  continueFunc: () => void;
  setStepDesciption?: (text: string) => void;
  setIsLoading: (isLoading: boolean) => void;
  /** Active cart of the journey; the coupon can only be applied when set. */
  cartId?: string | number;
  /** Main button label; the motor deep link pays from here (Buy Now). */
  continueLabel?: string;
}

const GENERIC_ERROR = 'Something went wrong. Please try again.';
// Discount type the quotation uses for coupon discounts (data source 95).
const COUPON_DISCOUNT_TYPE_ID = '21';

function getQuotation(details: any) {
  return details?.GeneralQuotation ?? details?.quotationResponse?.GeneralQuotation;
}

function formatPolicyNumber(details: any): string {
  const quotation = getQuotation(details);
  const raw =
    quotation?.InwardPolicyNo ||
    details?.InwardPolicyNo ||
    quotation?.DocumentNo ||
    details?.DocumentNo ||
    details?.documentNo;

  if (raw == null || String(raw).trim() === '') {
    return '—';
  }

  const text = String(raw).trim();
  return text.toUpperCase().startsWith('POL') ? text : `POL-${text}`;
}

function formatPremium(details: any): string {
  const quotation = getQuotation(details);
  const raw =
    quotation?.NetPremium ?? details?.price ?? details?.totalPremium ?? 0;
  const amount = Number(raw);

  if (!Number.isFinite(amount)) {
    return '0.00';
  }

  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}

export default function QuickPricingStep(props: StepProps) {
  const layoutDirection = useRTLDirection();
  const [promoCode, setPromoCode] = useState('');

  useEffect(() => {
    props.setStepDesciption?.('');
  }, []);

  const styles = useMemo(
    () => createStyles(Colors, layoutDirection),
    [layoutDirection],
  );

  const details = props.additionalDetails as any;
  const policyId =
    getQuotation(details)?.DocumentID ?? details?.documentId ?? details?.DocumentID;

  // "Get exclusive offers": kept in additionalDetails so the cart update
  // sends it to the backend (receivePromotions).
  const wantOffers: boolean = details?.receivePromotions ?? true;
  const toggleOffers = () =>
    props.setAdditionalDetails((prev: any) => ({
      ...prev,
      receivePromotions: !(prev?.receivePromotions ?? true),
    }));

  // Kept in additionalDetails so it stays applied and locked after Back.
  const appliedCoupon: string | undefined = details?.appliedCoupon;

  // Same sequence as the renewal quotation step: apply-coupon (cart) -> 95
  // (discount on the quotation) -> 45 (calculate) -> 91 (load).
  const onApplyCoupon = async () => {
    const code = promoCode.trim();
    if (!code || appliedCoupon || policyId == null) return;

    props.setIsLoading(true);
    try {
      const couponRes: any = await ApplyCoupon({ cartType: 1, couponCode: code });
      // apply-coupon returns the cart in PascalCase (CouponDiscount, IsValid, ...)
      const couponError =
        couponRes?.CouponValidationErrorMessage ?? couponRes?.errorMessage;
      if (
        couponError ||
        couponRes?.IsValid === false ||
        !(Number(couponRes?.CouponDiscount) > 0)
      ) {
        openSnackBar(couponError || 'This coupon is not valid.', false, true);
        return;
      }

      const discountValue = Number(couponRes?.DiscountValue) || 0;
      const isPercent = couponRes?.DiscountType === 'by_percent';

      await insertDocumentDiscount({
        DiscountPercentage: isPercent ? discountValue : 0,
        DiscountAmount: isPercent ? 0 : discountValue,
        DiscountTypeID: COUPON_DISCOUNT_TYPE_ID,
        DocumentId: String(policyId),
      });

      const calcRes = await calculateRenewalQuotation({
        DocumentID: Number(policyId),
        CheckForApproval: false,
        GetClausesOnCalcuate: false,
      });
      if (!isSuccessStatus(calcRes?.Status)) {
        throw new Error(getStatusReason(calcRes?.Status) ?? GENERIC_ERROR);
      }

      const quotationRes = await loadRenewalQuotation({
        QuotationID: Number(policyId),
      });
      if (!quotationRes?.GeneralQuotation) {
        throw new Error(getStatusReason(quotationRes?.Status) ?? GENERIC_ERROR);
      }

      // The premium is read from GeneralQuotation (top level first), so both
      // places are refreshed.
      props.setAdditionalDetails((prev: any) => ({
        ...prev,
        GeneralQuotation: quotationRes.GeneralQuotation,
        PolicyInterests: quotationRes.PolicyInterests ?? prev?.PolicyInterests,
        quotationResponse: quotationRes,
        appliedCoupon: code,
      }));
      openSnackBar('The Coupon Is Applied Successfully', true, true);
    } catch (error: any) {
      devLog('KYC coupon error', error);
      openSnackBar(error?.message || GENERIC_ERROR, false, true);
    } finally {
      props.setIsLoading(false);
    }
  };

  return (
    <CustomColumnView style={styles.rootColumn}>
      <View style={styles.resultsCard}>
        <View style={styles.premiumBlock}>
          <CustomRowView style={styles.shieldContainer}>
            <ShieldIcon size={widthPercentage(5)} color="#1CB3F7" />
            <TranslatedText style={styles.coverageTitle}>
              Comprehensive Coverage
            </TranslatedText>
          </CustomRowView>
          <Text style={styles.policyNumber}>{formatPolicyNumber(details)}</Text>
          <Text style={styles.pricingText}>JOD {formatPremium(details)}</Text>
          <TranslatedText style={styles.typeText}>Premium</TranslatedText>
        </View>

        <View style={styles.discountSection}>
          <TranslatedText style={styles.saveTitle}>
            Save on Your Premium
          </TranslatedText>
          <TranslatedText style={styles.discountLabel}>
            Have a Discount Code?
          </TranslatedText>
          <TextInput
            value={appliedCoupon ?? promoCode}
            onChangeText={setPromoCode}
            editable={!appliedCoupon}
            placeholder="Enter promo code"
            placeholderTextColor={globalPlaceholderColor}
            style={[styles.promoInput, appliedCoupon ? { opacity: 0.6 } : null]}
            textAlign={layoutDirection ? 'right' : 'left'}
            autoCapitalize="characters"
          />

          {props.cartId != null && (
            <PrimaryButton
              name={appliedCoupon ? 'Discount Applied' : 'Apply Discount'}
              style={[
                styles.continueButton,
                { marginTop: widthPercentage(3) },
                appliedCoupon ? { opacity: 0.6 } : null,
              ]}
              disabled={Boolean(appliedCoupon) || !promoCode.trim()}
              onPress={onApplyCoupon}
            />
          )}

          <TouchableOpacity
            style={styles.offersBox}
            activeOpacity={0.85}
            onPress={toggleOffers}
          >
            <CustomRowView style={styles.offersRow}>
              {wantOffers ? (
                <Checkedbox
                  size={widthPercentage(5.5)}
                  color="#1CB3F7"
                  fill={true}
                />
              ) : (
                <Uncheckedbox size={widthPercentage(5.5)} color="#1CB3F7" />
              )}
              <View style={styles.offersTextWrap}>
                <TranslatedText style={styles.offersTitle}>
                  Get exclusive offers
                </TranslatedText>
                <TranslatedText style={styles.offersSubtitle}>
                  Subscribe to receive future promo codes and special deals.
                </TranslatedText>
              </View>
            </CustomRowView>
          </TouchableOpacity>
        </View>
      </View>

      <MotorCoverageIncludesList
        // Remount after a coupon so covers (83) reload with discounted prices.
        key={appliedCoupon ? 'coupon-applied' : 'no-coupon'}
        policyId={policyId}
        setIsLoading={props.setIsLoading}
        additionalDetails={details}
        allowEditCovers={false}
      />

      <View style={styles.footer}>
        <PrimaryButton
          name={props.continueLabel ?? 'Continue'}
          style={styles.continueButton}
          onPress={props.continueFunc}
        />
        <PrimaryButton
          name="Back"
          textStyle={{ color: 'black' }}
          style={styles.backButton}
          onPress={() => {
            props.backFunc();
          }}
        />
      </View>
    </CustomColumnView>
  );
}
