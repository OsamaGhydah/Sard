import React from 'react';
import { StyleSheet, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { TRAVEL_TEST_DATA } from '@/testData';
import { InfoNote, PrimaryAction, TextAction } from '@/features/travel/components/TravelForm';
import { BottomSheet, OtpBoxes } from '@/features/travel/components/TravelWidgets';
import type { TripDetailsLogic } from '../useTripDetailsStep';

const CODE_LENGTH = TRAVEL_TEST_DATA.otpCode.length;
const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
const mmss = (s: number) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;

// "Verify the policy holder": code sent to the phone on file in the
// national registry. Wrong code -> attempts left, resend after a countdown.
const HolderOtpSheet = ({ logic }: { logic: TripDetailsLogic }) => {
  const { otp, holder } = logic;
  return (
    <BottomSheet visible={otp.open} onClose={logic.closeOtp}>
      <View style={styles.icon}>
        <BrandIcon name="lock" size={widthPercentage(6)} color={brandColors.brandBlue} />
      </View>
      <TranslatedText style={styles.title}>Verify the policy holder</TranslatedText>
      <TranslatedText style={styles.text}>
        We sent a code to the phone registered in the national registry
      </TranslatedText>
      <TranslatedText style={styles.phone}>
        {`${holder.person?.phone ?? ''} · NID ${holder.nid}`}
      </TranslatedText>

      <OtpBoxes
        length={CODE_LENGTH}
        value={otp.code}
        onChange={logic.setOtpCode}
        error={!!otp.error}
        autoFocus
      />
      {!!otp.error && <InfoNote tone="error" text={otp.error} style={styles.noTop} />}

      <View style={styles.links}>
        {otp.resendIn > 0 ? (
          <TranslatedText style={styles.muted}>{`Resend code in ${mmss(otp.resendIn)}`}</TranslatedText>
        ) : (
          <TextAction label="Resend code" onPress={logic.resendOtp} />
        )}
        <TranslatedText style={styles.muted}>
          Wrong phone number? Update it at the national registry
        </TranslatedText>
        <TranslatedText style={styles.test}>{`Test code: ${TRAVEL_TEST_DATA.otpCode}`}</TranslatedText>
      </View>

      <PrimaryAction
        variant="navy"
        label="Verify and fetch my data"
        disabled={otp.code.length < CODE_LENGTH}
        loading={otp.verifying}
        onPress={logic.verifyOtp}
      />
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  icon: {
    alignSelf: 'center',
    width: widthPercentage(12),
    height: widthPercentage(12),
    borderRadius: widthPercentage(6),
    backgroundColor: brandColors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: heightPercentage(1),
  },
  title: {
    marginTop: heightPercentage(1.2),
    color: brandColors.textPrimary,
    fontSize: widthPercentage(4.6),
    fontWeight: '700',
    textAlign: 'center',
  },
  text: { color: brandColors.textSecondary, fontSize: widthPercentage(3.3), textAlign: 'center', marginTop: heightPercentage(0.5) },
  phone: { color: brandColors.textPrimary, fontSize: widthPercentage(3.4), textAlign: 'center', fontWeight: '700' },
  noTop: { marginTop: 0 },
  links: { alignItems: 'center', gap: heightPercentage(0.8), marginVertical: heightPercentage(1.5) },
  muted: { color: brandColors.textSecondary, fontSize: widthPercentage(3.1), textAlign: 'center' },
  test: { color: brandColors.iconInactive, fontSize: widthPercentage(2.8) },
});

export default HolderOtpSheet;
