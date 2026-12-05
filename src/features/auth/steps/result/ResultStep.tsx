import React, { useMemo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import { createStepStyles } from '@/features/auth/components/RegisterStepper/RegisterStepper.styles';

type Props = {
  success: boolean;
  title: string;
  message: string;
  onGoToLogin: () => void;
  // Fail only: shows a "Try again" button.
  onRetry?: () => void;
};

// Outcome screen of an auth flow (register / reset password).
const ResultStep = ({ success, title, message, onGoToLogin, onRetry }: Props) => {
  const Colors = useColors();
  const styles = useMemo(() => createStepStyles(Colors), [Colors]);
  const tint = success ? Colors.success : Colors.error;

  return (
    <View style={styles.result}>
      <View
        style={[
          styles.resultBadge,
          { backgroundColor: success ? '#E3F4EC' : Colors.surfaceTint },
        ]}
      >
        <BrandIcon
          name={success ? 'shield_check' : 'alert_circle'}
          size={36}
          color={tint}
        />
      </View>

      <TranslatedText style={styles.resultTitle}>{title}</TranslatedText>
      <TranslatedText style={styles.resultText}>{message}</TranslatedText>

      <View style={styles.buttons}>
        {!success && onRetry && (
          <TouchableOpacity style={styles.primaryButton} onPress={onRetry}>
            <TranslatedText style={styles.primaryButtonText}>Try again</TranslatedText>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={success ? styles.primaryButton : styles.outlineButton}
          onPress={onGoToLogin}
        >
          <TranslatedText
            style={success ? styles.primaryButtonText : styles.outlineButtonText}
          >
            Login
          </TranslatedText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ResultStep;
