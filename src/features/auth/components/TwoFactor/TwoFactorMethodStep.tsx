import React, { useMemo, useState } from 'react';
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
import { maskEmail, maskPhone } from './maskContact';

type Props = {
  user: TwoFactorUser;
  initialProvider?: TwoFactorProvider | null;
  onContinue: (provider: TwoFactorProvider) => void;
};

// Step 2 of login: choose where to send the code (phone or email).
const TwoFactorMethodStep = ({ user, initialProvider, onContinue }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const isSending = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isSendingOTP,
  );

  const phone = maskPhone(user.phoneNumber || user.encodedPhoneNumber);
  const email = maskEmail(user.email || user.encodedEmail);

  const methods = [
    {
      key: TwoFactorProvider.Phone,
      icon: 'phone' as const,
      label: 'Mobile number',
      value: phone,
    },
    {
      key: TwoFactorProvider.Email,
      icon: 'mail' as const,
      label: 'Email',
      value: email,
    },
  ].filter(m => m.value); // hide a method the user has no contact for

  const [selected, setSelected] = useState<TwoFactorProvider | null>(
    initialProvider ?? (methods.length === 1 ? methods[0].key : null),
  );

  const row = { flexDirection: isRTL ? 'row-reverse' : 'row' } as const;

  return (
    <View style={styles.container}>
      <View style={[styles.badge, isRTL ? styles.alignEnd : styles.alignStart]}>
        <BrandIcon name="shield_check" size={26} color={Colors.secondary} />
      </View>

      <TranslatedText style={[styles.title, isRTL && styles.textRTL]}>
        Choose verification method
      </TranslatedText>
      <TranslatedText style={[styles.subtitle, isRTL && styles.textRTL]}>
        We will send a 6-digit code to confirm it's you
      </TranslatedText>

      <View style={styles.methods}>
        {methods.map(m => {
          const isSelected = selected === m.key;
          return (
            <TouchableOpacity
              key={m.key}
              style={[styles.methodCard, row, isSelected && styles.methodCardSelected]}
              onPress={() => setSelected(m.key)}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
            >
              <View style={styles.methodIcon}>
                <BrandIcon name={m.icon} size={20} color={Colors.secondary} />
              </View>
              <View style={styles.methodText}>
                <TranslatedText style={[styles.methodLabel, isRTL && styles.textRTL]}>
                  {m.label}
                </TranslatedText>
                {/* Masked contact: shown as is, not translated. */}
                <Text style={[styles.methodValue, isRTL && styles.textRTL]}>
                  {m.value}
                </Text>
              </View>
              <BrandIcon
                name={isSelected ? 'check_circle' : 'circle'}
                size={22}
                color={isSelected ? Colors.secondary : Colors.textMuted}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      <PrimaryButton
        name="Continue"
        style={styles.button}
        disabled={selected === null}
        loading={isSending}
        onPress={() => selected !== null && onContinue(selected)}
      />
    </View>
  );
};

export default TwoFactorMethodStep;
