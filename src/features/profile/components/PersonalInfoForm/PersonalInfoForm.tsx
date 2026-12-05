import React, { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Loader } from '@/shared/ui';
import OtpModal from '@/shared/components/OTPModal/OTPModal';
import { OtpPurpose } from '@/shared/constants/OtpPurposeEnum';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import Fonts from '@/shared/theme/typography';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { usePersonalInformation } from '@/features/profile/components/FicProfilePersonalInformation/usePersonalInformation';
import { PROFILE_BORDER, useProfileDir } from '@/features/profile/components/ProfileUI/ProfileUI';

// "8/21/1971 12:00:00 AM +00:00" or "1971-08-21..." -> "21 / 08 / 1971"
const formatDob = (raw?: string) => {
  if (!raw || typeof raw !== 'string') return '';
  const s = raw.trim();
  const pad = (n: number) => String(n).padStart(2, '0');
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]} / ${iso[2]} / ${iso[1]}`;
  const [m, d, y] = s.split(' ')[0].split('/').map(Number);
  return m && d && y ? `${pad(d)} / ${pad(m)} / ${y}` : '';
};

const digits = (v?: string) => (v ?? '').replace(/\D/g, '');

const InfoField = ({
  label,
  value,
  icon,
  locked,
  onChangeText,
  keyboardType,
}: {
  label: string;
  value: string;
  icon: BrandIconName;
  locked?: boolean;
  onChangeText?: (v: string) => void;
  keyboardType?: 'phone-pad' | 'email-address';
}) => {
  const { row, align } = useProfileDir();
  return (
    <View style={styles.field}>
      <TranslatedText style={[styles.label, align]}>{label}</TranslatedText>
      <View style={[row, styles.input, locked && styles.inputLocked]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          editable={!locked}
          keyboardType={keyboardType}
          autoCapitalize="none"
          style={[styles.inputText, align, locked && styles.inputTextLocked]}
        />
        <BrandIcon
          name={locked ? 'lock' : icon}
          size={widthPercentage(4.6)}
          color={locked ? brandColors.iconInactive : brandColors.brandBlue}
        />
      </View>
    </View>
  );
};

// Personal information (design: "البيانات الشخصية").
//   Identity (NNI, name, birth date) is read-only: it comes from the
//   national ID. Phone and email can change; saving them goes through the
//   existing OTP + customer update flow (usePersonalInformation).
const PersonalInfoForm = () => {
  const { row, align } = useProfileDir();
  const userInfo = useSelector((s: SystemReducerStatesType) => s.Auth.UserInfo);
  const {
    handleSave,
    showOTPModal,
    otpInit,
    closeEditing,
    completeEditing,
    localLoader,
    authLoading,
    userAccountLoading,
    isCorporate,
  } = usePersonalInformation();

  const [phone, setPhone] = useState(userInfo?.mobilephone ?? '');
  const [email, setEmail] = useState(userInfo?.email ?? '');

  const changed =
    digits(phone) !== digits(userInfo?.mobilephone) || email.trim() !== (userInfo?.email ?? '');
  const valid = digits(phone).length >= 8 && /\S+@\S+\.\S+/.test(email.trim());

  const save = () =>
    handleSave(
      {
        name: userInfo?.fullName,
        nationalId: userInfo?.username,
        dob: userInfo?.dateofbirth,
        email: email.trim(),
        mobile: phone,
      },
      true,
    );

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <InfoField
          label={isCorporate ? 'Commercial register (CR)' : 'National ID number (NNI)'}
          value={userInfo?.username ?? ''}
          icon="user_circle"
          locked
        />
        <InfoField label="Full name" value={userInfo?.fullName ?? ''} icon="person" locked />
        {!isCorporate && (
          <InfoField
            label="Date of birth"
            value={formatDob(userInfo?.dateofbirth)}
            icon="calendar"
            locked
          />
        )}

        <View style={[row, styles.note]}>
          <BrandIcon name="shield_check" size={widthPercentage(5)} color={brandColors.brandBlue} />
          <TranslatedText style={[styles.noteText, align]}>
            Identity data is linked to your national ID and cannot be edited. To correct it, contact us or visit an agency.
          </TranslatedText>
        </View>

        <InfoField label="Phone number" value={phone} icon="phone" keyboardType="phone-pad" onChangeText={setPhone} />
        <InfoField label="Email" value={email} icon="mail" keyboardType="email-address" onChangeText={setEmail} />

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!changed || !valid}
          onPress={save}
          style={[styles.save, (!changed || !valid) && styles.saveDisabled]}
        >
          <TranslatedText style={styles.saveText}>Save changes</TranslatedText>
        </TouchableOpacity>
        <TranslatedText style={styles.footnote}>
          Changing the phone number or email requires verification with an OTP code.
        </TranslatedText>
      </ScrollView>

      <Loader loading={authLoading || userAccountLoading || localLoader} opacity={0.2} />

      {showOTPModal && otpInit && (
        <OtpModal
          key={JSON.stringify(otpInit)}
          onCancel={closeEditing}
          onVerify={completeEditing}
          visible
          initialValues={otpInit}
          autoCloseOnVerify
          porpuse={OtpPurpose.UpdateProfile}
          hidePhoneNumber={isCorporate}
        />
      )}
    </>
  );
};

const FIELD_BG_LOCKED = '#F1F4F8';

const styles = StyleSheet.create({
  // Room at the bottom for the floating tab bar.
  content: { paddingHorizontal: mainpadding, paddingTop: heightPercentage(2.5), paddingBottom: heightPercentage(14) },
  field: { marginBottom: heightPercentage(2) },
  label: {
    color: brandColors.textPrimary,
    fontSize: widthPercentage(3.5),
    marginBottom: heightPercentage(0.8),
  },
  input: {
    alignItems: 'center',
    gap: widthPercentage(2),
    height: heightPercentage(6.4),
    borderWidth: 1,
    borderColor: PROFILE_BORDER,
    borderRadius: widthPercentage(3.5),
    paddingHorizontal: widthPercentage(4),
    backgroundColor: '#FFFFFF',
  },
  inputLocked: { backgroundColor: FIELD_BG_LOCKED, borderColor: '#E1E6EC' },
  inputText: {
    flex: 1,
    color: brandColors.textPrimary,
    fontSize: widthPercentage(4),
    fontFamily: Fonts.primary,
    paddingVertical: 0,
  },
  // Locked values stay dark (design); only the lock icon is grey.
  inputTextLocked: { color: brandColors.textPrimary },
  note: {
    gap: widthPercentage(2.5),
    alignItems: 'center',
    backgroundColor: '#F2F7FC',
    borderWidth: 1,
    borderColor: '#DCE8F4',
    borderRadius: widthPercentage(3.5),
    padding: widthPercentage(3.5),
    marginBottom: heightPercentage(2.2),
  },
  noteText: { flex: 1, color: brandColors.textSecondary, fontSize: widthPercentage(3.2), lineHeight: widthPercentage(4.9) },
  save: {
    marginTop: heightPercentage(1.5),
    height: heightPercentage(6.6),
    borderRadius: widthPercentage(3.5),
    backgroundColor: brandColors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Nothing changed yet: same navy, faded.
  saveDisabled: { opacity: 0.45 },
  saveText: { color: '#FFFFFF', fontSize: widthPercentage(4.2), fontWeight: '700' },
  footnote: {
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3),
    textAlign: 'center',
    marginTop: heightPercentage(1.5),
  },
});

export default PersonalInfoForm;
