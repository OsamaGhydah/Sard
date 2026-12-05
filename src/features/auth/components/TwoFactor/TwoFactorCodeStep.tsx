import React, { useEffect, useMemo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { PrimaryButton } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {
  TwoFactorProvider,
  TwoFactorUser,
} from '@/features/auth/components/LoginForm/useLoginForm';
import { createStyles } from './TwoFactor.styles';
import CodeInput from '@/shared/ui/CodeInput';
import { maskEmail, maskPhone } from './maskContact';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;

type Props = {
  user: TwoFactorUser;
  provider: TwoFactorProvider | null;
  onVerify: (code: string) => void;
  onResend: () => Promise<boolean>;
};

const formatTime = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// Step 3 of login: enter the code, resend after a countdown.
const TwoFactorCodeStep = ({ user, provider, onVerify, onResend }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const isVerifying = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isVerifying,
  );
  const isSending = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isSendingOTP,
  );

  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const handleResend = async () => {
    const sent = await onResend();
    if (sent) {
      setCode('');
      setSecondsLeft(RESEND_SECONDS);
    }
  };

  const isEmail = provider === TwoFactorProvider.Email;
  const target = isEmail
    ? maskEmail(user.email || user.encodedEmail)
    : maskPhone(user.phoneNumber || user.encodedPhoneNumber);

  const row = { flexDirection: isRTL ? 'row-reverse' : 'row' } as const;

  return (
    <View style={styles.container}>
      <View style={[styles.badge, isRTL ? styles.alignEnd : styles.alignStart]}>
        <BrandIcon name="shield_check" size={26} color={Colors.secondary} />
      </View>

      <TranslatedText style={[styles.title, isRTL && styles.textRTL]}>
        Enter verification code
      </TranslatedText>
      <Text style={[styles.subtitle, isRTL && styles.textRTL]}>
        <TranslatedText style={styles.subtitle}>
          {isEmail
            ? 'We sent a 6-digit code to your email'
            : 'We sent a 6-digit code to your phone ending in'}
        </TranslatedText>
        {` ${target}`}
      </Text>

      <CodeInput
        value={code}
        onChange={setCode}
        length={CODE_LENGTH}
        styles={styles}
      />

      <View style={[styles.resendRow, row]}>
        <TranslatedText style={styles.mutedText}>
          Didn't receive the code?
        </TranslatedText>
        {secondsLeft > 0 ? (
          <Text style={styles.mutedText}>
            <TranslatedText style={styles.mutedText}>Resend in</TranslatedText>
            {` ${formatTime(secondsLeft)}`}
          </Text>
        ) : (
          <TouchableOpacity onPress={handleResend} disabled={isSending}>
            <TranslatedText style={styles.linkText}>Resend code</TranslatedText>
          </TouchableOpacity>
        )}
      </View>

      <PrimaryButton
        name="Verify"
        style={styles.button}
        disabled={code.length !== CODE_LENGTH}
        loading={isVerifying}
        onPress={() => onVerify(code)}
      />
    </View>
  );
};

export default TwoFactorCodeStep;
