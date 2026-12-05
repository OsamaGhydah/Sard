// A10 · Payment via Bankily (B-PAY) within 48 working hours.
// States: wrong Bankily code (3 attempts), payment failed, payment window expired.
import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import CodeInput from '@/shared/ui/CodeInput';
import { MOTOR_TEST_DATA } from '@/testData';
import {
  Banner,
  Field,
  money,
  PageTitle,
  Section,
  SummaryBar,
  TrText,
  useIssuanceStyles,
} from '../components/IssuanceUI';
import StepScaffold from '../components/StepScaffold';
import { IssuanceError, payPremium } from '../api/motorIssuance.api';
import { MotorIssuance } from '../hooks/useMotorIssuance';
import { PaymentMethod } from '../types';

const CODE_LENGTH = 4;
const MAX_ATTEMPTS = MOTOR_TEST_DATA.bankilyMaxAttempts;

const OTHER_METHODS: { key: PaymentMethod; name: string; sub: string; letter: string; color: string }[] = [
  { key: 'masrvi', name: 'Masrvi', sub: 'Masrvi wallet', letter: 'M', color: '#1D9E75' },
  { key: 'card', name: 'Bank card', sub: 'Visa · Mastercard', letter: 'C', color: '#1B3A57' },
];

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const pad = (n: number) => String(n).padStart(2, '0');

// Mauritanian mobile: 8 digits starting with 2, 3 or 4 (with or without +222).
const localDigits = (p: string) => p.replace(/\D/g, '').replace(/^222/, '');
const isPhone = (p: string) => /^[234]\d{7}$/.test(localDigits(p));

const useCountdown = (deadline?: number) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, (deadline ?? now) - now);
  return {
    expired: !!deadline && left === 0,
    h: Math.floor(left / 3600000),
    m: Math.floor((left % 3600000) / 60000),
    s: Math.floor((left % 60000) / 1000),
  };
};

const PaymentStep = ({ issuance, onExit }: { issuance: MotorIssuance; onExit: () => void }) => {
  const { state, update, goTo, finalPremium: premium } = issuance;
  const { Colors, styles, row, align } = useIssuanceStyles();
  // The Bankily account verified in A4.
  const [phone, setPhone] = useState(state.bankilyPhone || state.owner?.phone || '');
  const [code, setCode] = useState('');
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string>();
  const [attempts, setAttempts] = useState(0);
  const { expired, h, m, s } = useCountdown(state.paymentDeadline);

  const isBankily = state.paymentMethod === 'bankily';
  const locked = attempts >= MAX_ATTEMPTS;
  const phoneError = phone && !isPhone(phone) ? 'Enter a valid Bankily number (8 digits).' : undefined;
  const canPay = isBankily && !expired && !locked && isPhone(phone) && code.length === CODE_LENGTH;

  const deadline = state.paymentDeadline ? new Date(state.paymentDeadline) : undefined;

  const pay = async () => {
    setPaying(true);
    setError(undefined);
    try {
      const res = await payPremium(state.paymentMethod, phone, code);
      update({ policyNumber: res.policyNumber, paymentReference: res.paymentReference });
      goTo('issued');
    } catch (e) {
      setCode('');
      const c = (e as IssuanceError).code;
      if (c === 'INVALID_PAYMENT_CODE') {
        const used = attempts + 1;
        setAttempts(used);
        setError(
          used >= MAX_ATTEMPTS
            ? 'Too many incorrect codes. Create a new payment code in Bankily, then tap “I have a new code”.'
            : 'The payment code is incorrect or already used. Check it in Bankily and try again.',
        );
      } else {
        setError('The payment did not go through. No amount was taken. Please try again.');
      }
    } finally {
      setPaying(false);
    }
  };

  /* ----- expired ----- */
  if (expired) {
    return (
      <StepScaffold bar={<SummaryBar cta="Start a new quote" onPress={onExit} />}>
        <View style={[styles.card, { alignItems: 'center', marginTop: 24 }]}>
          <View style={[styles.successIconOuter, { backgroundColor: Colors.warningBg, marginTop: 0, width: 64, height: 64 }]}>
            <BrandIcon name="clock" size={26} color={Colors.warning} />
          </View>
          <TranslatedText style={styles.centerTitle}>The payment window has ended</TranslatedText>
          <TrText style={[styles.centerSub, { marginBottom: 12 }]} params={{ quote: state.quoteNumber ?? '' }}>
            {'Offer {quote} was cancelled automatically because it was not paid within 48 working hours. Nothing was charged.'}
          </TrText>
          <Banner tone="info" icon="info" text="Start a new quote at any time: your vehicle details are kept in the registry, so it only takes a few minutes." />
        </View>
      </StepScaffold>
    );
  }

  return (
    <StepScaffold
      bar={
        <SummaryBar
          priceLabel="Amount due"
          price={premium}
          cta="Pay {amount}"
          ctaParams={{ amount: money(premium) }}
          disabled={!canPay}
          loading={paying}
          onPress={pay}
        />
      }
    >
      {/* Deadline */}
      <View style={styles.countdown}>
        <View style={[row, { gap: 8, alignItems: 'flex-start' }]}>
          <BrandIcon name="clock" size={18} color={Colors.warning} />
          <View style={styles.flex1}>
            <TranslatedText style={[styles.docTitle, align, { color: Colors.warning }]}>
              Complete payment within 48 working hours
            </TranslatedText>
            {deadline && (
              <TrText
                style={[styles.docHint, align, { color: Colors.warning }]}
                params={{
                  day: WEEKDAYS[deadline.getDay()],
                  date: `${pad(deadline.getDate())}/${pad(deadline.getMonth() + 1)}`,
                  time: `${pad(deadline.getHours())}:${pad(deadline.getMinutes())}`,
                }}
              >
                {'Pay before {day} {date} at {time}. After that the offer is cancelled automatically.'}
              </TrText>
            )}
          </View>
        </View>
        <View style={[row, styles.countdownBoxes]}>
          {[
            [pad(h), 'hours'],
            [pad(m), 'minutes'],
            [pad(s), 'seconds'],
          ].map(([v, u]) => (
            <View key={u} style={styles.countdownBox}>
              <Text style={styles.countdownNum}>{v}</Text>
              <TranslatedText style={styles.countdownUnit}>{u}</TranslatedText>
            </View>
          ))}
        </View>
      </View>

      <PageTitle title="Secure" accent="payment." subtitle="Choose the payment method that suits you." />

      <Section title="Payment method">
        <TrText style={[styles.cardSubtitle, align, { marginTop: -10, marginBottom: 12 }]} params={{ quote: state.quoteNumber ?? '' }}>
          {'Draft contract {quote}'}
        </TrText>

        {/* Bankily */}
        <TouchableOpacity
          style={[row, styles.payMethod, isBankily && styles.payMethodActive]}
          onPress={() => update({ paymentMethod: 'bankily' })}
        >
          <View style={[styles.payLogo, { backgroundColor: Colors.bankily }]}>
            <Text style={styles.payLogoText}>B</Text>
          </View>
          <View style={styles.flex1}>
            <TranslatedText style={[styles.docTitle, align]}>Bankily</TranslatedText>
            <TranslatedText style={[styles.docHint, align]}>Pay with B-PAY</TranslatedText>
          </View>
          <View style={[styles.radio, isBankily && styles.radioOn]}>{isBankily && <View style={styles.radioDot} />}</View>
        </TouchableOpacity>

        {isBankily && (
          <View style={styles.bankilyPanel}>
            <View style={[row, { alignItems: 'center', gap: 8, marginBottom: 12 }]}>
              <View style={[styles.payLogo, { backgroundColor: Colors.bankily, width: 28, height: 28 }]}>
                <BrandIcon name="lock" size={14} color={Colors.white} />
              </View>
              <TranslatedText style={styles.docTitle}>Pay with Bankily (B-PAY)</TranslatedText>
            </View>
            <View style={styles.stepsBox}>
              <TranslatedText style={[styles.stepsText, align]}>1. Open the Bankily app → “Electronic payment / B-PAY”.</TranslatedText>
              <TrText style={[styles.stepsText, align]} params={{ amount: money(premium) }}>
                {'2. Create a payment code for {amount}.'}
              </TrText>
              <TranslatedText style={[styles.stepsText, align]}>3. Enter your phone number and the code here to confirm.</TranslatedText>
            </View>
            <Field
              label="Bankily phone number"
              icon="phone"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={t => {
                setError(undefined);
                setPhone(t);
              }}
              error={phoneError}
              placeholder="36 12 34 47"
            />
            <TranslatedText style={[styles.fieldLabel, align]}>Payment code (OTP)</TranslatedText>
            <CodeInput
              value={code}
              onChange={t => {
                setError(undefined);
                setCode(t);
              }}
              length={CODE_LENGTH}
              styles={{
                ...styles,
                codeBox: [styles.codeBox, styles.codeBoxBankily, error && !locked ? { borderColor: Colors.error } : null],
              }}
            />
            {!!error && <Banner tone="error" text={error} />}
            {locked ? (
              <TouchableOpacity
                onPress={() => {
                  setAttempts(0);
                  setError(undefined);
                }}
                style={{ marginBottom: 8 }}
              >
                <TranslatedText style={[styles.linkText, align]}>I have a new code</TranslatedText>
              </TouchableOpacity>
            ) : null}
            <TranslatedText style={[styles.mutedSmall, align]}>
              We will never ask for your PIN. The payment code can be used only once.
            </TranslatedText>
          </View>
        )}

        {/* Other methods: side by side, as in the design */}
        <View style={[row, { gap: 10 }]}>
          {OTHER_METHODS.map(method => {
            const active = method.key === state.paymentMethod;
            return (
              <TouchableOpacity
                key={method.key}
                style={[row, styles.payMethod, styles.flex1, active && styles.payMethodActive, { marginBottom: 0 }]}
                onPress={() => {
                  setError(undefined);
                  update({ paymentMethod: method.key });
                }}
              >
                <View style={[styles.payLogo, { backgroundColor: method.color, width: 32, height: 32 }]}>
                  <Text style={styles.payLogoText}>{method.letter}</Text>
                </View>
                <View style={styles.flex1}>
                  <TranslatedText style={[styles.docTitle, align]} numberOfLines={1}>{method.name}</TranslatedText>
                  <TranslatedText style={[styles.docHint, align]} numberOfLines={1}>{method.sub}</TranslatedText>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
        {!isBankily && (
          <View style={{ marginTop: 12 }}>
            <Banner tone="info" icon="info" text="This payment method will be available soon. Please use Bankily for now." />
          </View>
        )}
      </Section>
    </StepScaffold>
  );
};

export default PaymentStep;
