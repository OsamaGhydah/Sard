import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { TRAVEL_TEST_DATA } from '@/testData';
import {
  BORDER,
  Field,
  InfoNote,
  PrimaryAction,
  SectionTitle,
  StepIntro,
  StepScaffold,
  useRow,
} from '@/features/travel/components/TravelForm';
import { LoadingDialog, OtpBoxes } from '@/features/travel/components/TravelWidgets';
import {
  newPaymentRef,
  payWithBankily,
  payWithProvider,
} from '@/features/travel/api/travelMock.api';
import {
  formatAmount,
  labelOf,
  pricing,
  TravelStepProps,
} from '@/features/travel/hooks/useTravelJourney';
import type { PaymentMethodId } from '@/features/travel/types';

const P = TRAVEL_TEST_DATA.payment;
const CODE_LENGTH = P.successCode.length;
const BANKILY = brandColors.bankily;
const BANKILY_BG = '#FFF8F2';
const BANKILY_BORDER = '#F3C9A6';

// idle -> paying -> (paid | wrongCode | failed)
type PayState = 'idle' | 'paying' | 'wrongCode' | 'failed';

const Logo = ({ letter, color, small }: { letter: string; color: string; small?: boolean }) => (
  <View style={[styles.logo, small && styles.logoSmall, { backgroundColor: color }]}>
    <TranslatedText style={[styles.logoText, small && styles.logoTextSmall]}>{letter}</TranslatedText>
  </View>
);

// Step 5: Bankily (B-PAY code generated in the Bankily app), Masrvi or card.
const PaymentStep = ({ data, update, onNext }: TravelStepProps) => {
  const row = useRow();
  const isRTL = useRTLDirection();
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  const price = pricing(data);
  const amount = `${formatAmount(price?.total ?? 0)} ${TRAVEL_TEST_DATA.currency}`;
  const method = data.paymentMethod ?? 'bankily';
  const quoteNo = data.quote?.no ?? '';

  const [phone, setPhone] = useState(P.bankilyPhone);
  const [code, setCode] = useState('');
  const [state, setState] = useState<PayState>('idle');
  const [ref, setRef] = useState('');

  const select = (id: PaymentMethodId) => {
    update({ paymentMethod: id });
    setState('idle');
  };

  const onCodeChange = (v: string) => {
    setCode(v);
    if (state === 'wrongCode' || state === 'failed') setState('idle');
  };

  const pay = async () => {
    const r = newPaymentRef();
    setRef(r);
    setState('paying');
    const res = method === 'bankily' ? await payWithBankily(code) : await payWithProvider();
    if (res === 'paid') return onNext();
    setState(res);
    // A refused payment burns the code: the user generates a new one.
    if (res === 'failed') setCode('');
  };

  // Footer: what the user must do next (design wording).
  const bankilyReady = code.length === CODE_LENGTH && !!phone;
  const footer =
    state === 'paying'
      ? { label: 'Confirming…', disabled: true }
      : state === 'failed'
      ? { label: 'Try again', disabled: false }
      : method !== 'bankily'
      ? { label: method === 'masrvi' ? 'Continue to Masrvi' : 'Continue to card payment', disabled: false }
      : state === 'wrongCode'
      ? { label: 'Enter a new payment code', disabled: true }
      : bankilyReady
      ? { label: `Pay ${amount}`, disabled: false }
      : { label: 'Enter the payment code from Bankily', disabled: true };

  const planLabel = `${labelOf(TRAVEL_TEST_DATA.planTypes, data.planType)} plan`;

  return (
    <StepScaffold
      footer={
        <PrimaryAction
          variant="navy"
          label={footer.label}
          disabled={footer.disabled}
          onPress={state === 'failed' ? () => setState('idle') : pay}
        />
      }
    >
      <StepIntro title="Secure" accent="payment." subtitle={`Quote ${quoteNo} · ${planLabel}`} />

      {state === 'failed' && (
        <InfoNote
          tone="error"
          icon="x_circle"
          text={`The payment did not go through (insufficient balance). Attempt reference ${ref} · quote ${quoteNo} is still valid.`}
        />
      )}

      {/* Amount due */}
      <View style={[row, styles.amount]}>
        <View>
          <TranslatedText style={[styles.muted, align]}>Amount due</TranslatedText>
          <TranslatedText style={[styles.amountValue, align]}>{amount}</TranslatedText>
        </View>
        <View>
          <TranslatedText style={[styles.muted, align]}>{`${price?.travellers ?? 0} travellers`}</TranslatedText>
          <TranslatedText style={[styles.muted, align]}>{`${price?.days ?? 0} days`}</TranslatedText>
        </View>
      </View>

      <SectionTitle title="Payment method" />
      {P.methods.map(m => {
        const on = m.id === method;
        return (
          <React.Fragment key={m.id}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => select(m.id)}
              disabled={state === 'paying'}
              style={[row, styles.method, on && styles.methodOn]}
            >
              <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
              <View style={styles.flex}>
                <TranslatedText style={[styles.methodLabel, align]}>{m.label}</TranslatedText>
                <TranslatedText style={[styles.muted, align]}>{m.hint}</TranslatedText>
              </View>
              <Logo letter={m.letter} color={m.color} />
            </TouchableOpacity>

            {/* Bankily panel: its own card under the Bankily row */}
            {on && m.id === 'bankily' && (
              <View style={styles.panel}>
                <View style={[row, styles.panelHead]}>
                  <Logo letter="B" color={BANKILY} small />
                  <TranslatedText style={styles.panelTitle}>Pay with Bankily (B-PAY)</TranslatedText>
                </View>

                <Field
                  label="Bankily phone number"
                  icon="phone"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                  editable={state !== 'paying'}
                />

                <View style={styles.howTo}>
                  {[
                    '1. Open the Bankily app → "E-payment / B-PAY".',
                    `2. Create a payment code for ${amount}.`,
                    '3. Enter your phone number and the code here to confirm.',
                  ].map(s => (
                    <TranslatedText key={s} style={[styles.howToText, align]}>
                      {s}
                    </TranslatedText>
                  ))}
                </View>

                <TranslatedText style={[styles.codeLabel, align]}>Payment code (OTP)</TranslatedText>
                <OtpBoxes
                  length={CODE_LENGTH}
                  value={code}
                  onChange={onCodeChange}
                  error={state === 'wrongCode'}
                  activeColor={BANKILY}
                  secure
                />

                {state === 'wrongCode' && (
                  <InfoNote
                    tone="error"
                    text="Wrong or expired payment code. Create a new code in Bankily and try again."
                    style={styles.noTop}
                  />
                )}

                <View style={[row, styles.safety]}>
                  <BrandIcon name="lock" size={widthPercentage(3.6)} color={brandColors.textSecondary} />
                  <TranslatedText style={[styles.safetyText, align]}>
                    We will never ask for your account PIN. A payment code works for one transaction only.
                  </TranslatedText>
                </View>
                <TranslatedText style={styles.test}>
                  {`Test: ${P.successCode} = paid · ${P.failCode} = insufficient balance · other = wrong code`}
                </TranslatedText>
              </View>
            )}
          </React.Fragment>
        );
      })}

      <LoadingDialog
        visible={state === 'paying'}
        title={`Confirming the payment with ${P.methods.find(x => x.id === method)?.label ?? ''}`}
        message={`Amount ${amount} · payment reference ${ref}. Do not close the app.`}
      />
    </StepScaffold>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  noTop: { marginTop: 0 },
  muted: { color: brandColors.textSecondary, fontSize: widthPercentage(3.1) },
  amount: {
    marginTop: heightPercentage(2),
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    borderRadius: widthPercentage(4),
    borderWidth: 1,
    borderColor: BORDER,
    padding: widthPercentage(4),
  },
  amountValue: { color: brandColors.navy, fontSize: widthPercentage(7), fontWeight: '700' },

  // Method rows
  method: {
    alignItems: 'center',
    gap: widthPercentage(3),
    backgroundColor: '#FFFFFF',
    borderRadius: widthPercentage(4),
    borderWidth: 1.5,
    borderColor: BORDER,
    padding: widthPercentage(3.5),
    marginBottom: heightPercentage(1.2),
  },
  methodOn: { borderColor: brandColors.brandBlue, backgroundColor: brandColors.surfaceTint },
  methodLabel: { color: brandColors.textPrimary, fontSize: widthPercentage(3.9), fontWeight: '700' },
  radio: {
    width: widthPercentage(5),
    height: widthPercentage(5),
    borderRadius: widthPercentage(2.5),
    borderWidth: 2,
    borderColor: '#C9D3DD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: brandColors.brandBlue },
  radioDot: {
    width: widthPercentage(2.4),
    height: widthPercentage(2.4),
    borderRadius: widthPercentage(1.2),
    backgroundColor: brandColors.brandBlue,
  },
  logo: {
    width: widthPercentage(10),
    height: widthPercentage(10),
    borderRadius: widthPercentage(2.8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoSmall: { width: widthPercentage(6), height: widthPercentage(6), borderRadius: widthPercentage(1.6) },
  logoText: { color: '#FFFFFF', fontWeight: '700', fontSize: widthPercentage(4.2) },
  logoTextSmall: { fontSize: widthPercentage(3) },

  // Bankily panel
  panel: {
    backgroundColor: BANKILY_BG,
    borderRadius: widthPercentage(4),
    borderWidth: 1.5,
    borderColor: BANKILY_BORDER,
    padding: widthPercentage(4),
    marginBottom: heightPercentage(1.2),
  },
  panelHead: { alignItems: 'center', gap: widthPercentage(2), marginBottom: heightPercentage(1.2) },
  panelTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(3.7), fontWeight: '700' },
  howTo: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: BANKILY_BORDER,
    borderRadius: widthPercentage(3),
    backgroundColor: '#FFFFFF',
    padding: widthPercentage(3),
    gap: heightPercentage(0.5),
  },
  howToText: { color: brandColors.textPrimary, fontSize: widthPercentage(3.1), lineHeight: widthPercentage(4.8) },
  codeLabel: { color: brandColors.textSecondary, fontSize: widthPercentage(3.2), marginTop: heightPercentage(1.5) },
  safety: { gap: widthPercentage(1.5), alignItems: 'center', marginTop: heightPercentage(1) },
  safetyText: { flex: 1, color: brandColors.textSecondary, fontSize: widthPercentage(2.9) },
  test: { color: brandColors.iconInactive, fontSize: widthPercentage(2.7), textAlign: 'center', marginTop: heightPercentage(0.8) },
});

export default PaymentStep;
