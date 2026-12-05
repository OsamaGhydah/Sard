import React, { useMemo, useState } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { CustomScrollView } from '@/shared/ui';
import { mainpadding } from '@/shared/theme/globalStyles';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { ONBOARDING_STEPS } from './Onboarding.steps';
import { createStyles } from './Onboarding.styles';

export type PropsType = {
  onCreateAccount: () => void;
  onLogin: () => void;
  onBrowseAsGuest: () => void;
};

// Page body inside CustomLayout: side padding, grows to fill the screen.
const scrollContent = { flexGrow: 1, paddingHorizontal: mainpadding };
const LAST_STEP = ONBOARDING_STEPS.length - 1;

// First-launch landing: 3 steps (image + text). "Next" moves one step,
// "Skip" jumps to the last step, which offers register / login / guest.
const Onboarding = (props: PropsType) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const [step, setStep] = useState(0);
  // The layout leaves the bottom edge free: keep the buttons above the
  // Android navigation bar / iPhone home indicator.
  const { bottom } = useSafeAreaInsets();

  const current = ONBOARDING_STEPS[step];
  const isLast = step === LAST_STEP;
  const textDirection = isRTL ? styles.textRTL : styles.textLTR;

  return (
    <CustomLayout
      // Android back walks back through the steps; no back button in the header.
      onBack={step > 0 ? () => setStep(s => s - 1) : undefined}
      hideBackButton
    >
      <CustomScrollView
        contentContainerStyle={[scrollContent, styles.content, { paddingBottom: bottom + mainpadding }]}
      >
        <View>
          <Image
            source={current.image}
            style={styles.image}
            resizeMode="cover"
          />

          <Text style={[styles.title, textDirection]}>
            <TranslatedText style={[styles.title, textDirection]}>
              {current.title}
            </TranslatedText>{' '}
            <TranslatedText
              style={[styles.title, styles.highlight, textDirection]}
            >
              {current.highlight}
            </TranslatedText>
          </Text>

          <TranslatedText style={[styles.description, textDirection]}>
            {current.description}
          </TranslatedText>
        </View>

        <View style={styles.footer}>
          <View
            style={[
              styles.dots,
              { flexDirection: isRTL ? 'row-reverse' : 'row' },
            ]}
          >
            {ONBOARDING_STEPS.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === step && styles.dotActive]}
              />
            ))}
          </View>

          {isLast ? (
            <>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={props.onCreateAccount}
                accessibilityRole="button"
              >
                <TranslatedText style={styles.primaryButtonText}>
                  Create account
                </TranslatedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.outlineButton}
                onPress={props.onLogin}
                accessibilityRole="button"
              >
                <TranslatedText style={styles.outlineButtonText}>
                  I have an account · Login
                </TranslatedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.linkButton}
                onPress={props.onBrowseAsGuest}
                accessibilityRole="button"
              >
                <TranslatedText style={styles.linkText}>
                  Browse as guest
                </TranslatedText>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => setStep(step + 1)}
                accessibilityRole="button"
              >
                <TranslatedText style={styles.primaryButtonText}>
                  Next
                </TranslatedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.linkButton}
                onPress={() => setStep(LAST_STEP)}
                accessibilityRole="button"
              >
                <TranslatedText style={styles.linkText}>Skip</TranslatedText>
              </TouchableOpacity>
            </>
          )}
        </View>
      </CustomScrollView>
    </CustomLayout>
  );
};

export default Onboarding;
