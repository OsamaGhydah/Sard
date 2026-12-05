import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { Loader } from '@/shared/ui';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import {
  IconTile,
  PROFILE_BORDER,
  ProfileCard,
  ProfileRow,
  ProfileSection,
  useProfileDir,
} from '@/features/profile/components/ProfileUI/ProfileUI';
import { useProfile } from './useProfile';

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('.')
    .toUpperCase();

const isRTLStart = (row: { flexDirection: string }) =>
  ({ alignSelf: row.flexDirection === 'row-reverse' ? 'flex-end' : 'flex-start' } as const);

// "My account" (design: profile). Data and actions come from useProfile.
const Profile = () => {
  const p = useProfile();
  const { row, align } = useProfileDir();
  const { user, summary } = p;

  const stats = [
    { value: summary.contracts, label: 'Active contracts', onPress: p.go.contracts },
    { value: summary.quotes, label: 'Quotes', onPress: p.go.quotes },
    { value: summary.endorsements, label: 'Endorsements', onPress: p.comingSoon },
    { value: summary.claims, label: 'Claim files', onPress: p.go.claims },
  ];

  return (
    <>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Identity: white, continues the header */}
        <View style={styles.identityWrap}>
        <View style={[row, styles.identity]}>
          <View style={styles.avatar}>
            <TranslatedText style={styles.avatarText}>{initials(user.fullName)}</TranslatedText>
          </View>
          <View style={styles.flex}>
            <TranslatedText style={[styles.name, align]} numberOfLines={1}>
              {user.fullName}
            </TranslatedText>
            <TranslatedText style={[styles.idLine, align]} numberOfLines={1}>
              {`${user.isCorporate ? 'CR' : 'NNI'} ${user.nid}${user.phone ? ` · ${user.phone}` : ''}`}
            </TranslatedText>
            {user.verified && (
              <View style={[styles.verified, isRTLStart(row)]}>
                <TranslatedText style={styles.verifiedText}>Verified account</TranslatedText>
              </View>
            )}
          </View>
        </View>
        </View>
        {/* Brand line: blue part + navy part */}
        <View style={styles.brandLine}>
          <View style={styles.brandLineBlue} />
          <View style={styles.brandLineNavy} />
        </View>

        <View style={styles.body}>

        {/* Account summary */}
        <TranslatedText style={[styles.summaryTitle, align]}>My account summary</TranslatedText>
        <ProfileCard style={styles.summary}>
          <View style={[row, styles.stats]}>
            {stats.map(s => (
              <TouchableOpacity key={s.label} style={styles.stat} activeOpacity={0.8} onPress={s.onPress}>
                <TranslatedText style={styles.statValue}>{String(s.value)}</TranslatedText>
                <TranslatedText style={styles.statLabel} numberOfLines={2}>
                  {s.label}
                </TranslatedText>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity activeOpacity={0.8} onPress={p.go.statement} style={[row, styles.statement]}>
            <IconTile name="file_text" color="#FFFFFF" bg={brandColors.headerNavy} />
            <View style={styles.flex}>
              <TranslatedText style={[styles.statementTitle, align]}>Statement of account</TranslatedText>
              {summary.installment && (
                <TranslatedText style={[styles.statementSub, align]}>
                  {`Amount due ${summary.installment.amount} ${summary.installment.currency}`}
                </TranslatedText>
              )}
            </View>
            <BrandIcon name="chevron_right" size={widthPercentage(4.5)} color={brandColors.iconInactive} />
          </TouchableOpacity>
        </ProfileCard>

        {/* My account */}
        <ProfileSection title="My account">
          <ProfileRow
            icon="user_circle"
            title="Personal information"
            subtitle="Name, date of birth, phone"
            onPress={p.go.personalInfo}
          />
          <ProfileRow
            icon="file_text"
            title="My documents"
            subtitle="ID card, driving licence"
            onPress={p.comingSoon}
          />
          <ProfileRow
            icon="receipt"
            title="Payments and receipts"
            subtitle="Bankily · Masrvi · cash"
            onPress={p.go.statement}
            last
          />
        </ProfileSection>

        {/* Sign-in */}
        <ProfileSection title="Sign-in">
          <ProfileRow icon="lock" title="Change password" onPress={p.go.changePassword} />
          <ProfileRow
            icon="shield_check"
            title="Two-step verification (OTP)"
            subtitle={user.phone ? `By SMS to ${user.phone}` : 'By SMS'}
            switchValue={p.twoFactor}
            onSwitch={p.setTwoFactor}
            last={!p.biometric.isHardwareAvailable}
          />
          {p.biometric.isHardwareAvailable && (
            <ProfileRow
              icon="fingerprint"
              title="Fingerprint / Face ID sign-in"
              switchValue={p.biometric.isEnabled}
              switchDisabled={p.biometric.isLoading}
              onSwitch={v => p.biometric.toggleBiometric(v)}
              last
            />
          )}
        </ProfileSection>

        {/* Preferences */}
        <ProfileSection title="Preferences">
          <ProfileRow
            icon="globe"
            title="Language"
            trailing={
              <View style={[row, styles.segment]}>
                {p.language.languages.map(l => {
                  const on = (l.value === p.language.languages[0].value) === p.language.isArabic;
                  return (
                    <TouchableOpacity
                      key={l.value}
                      onPress={() => !on && p.language.changeLanguage(l)}
                      style={[styles.segBtn, on && styles.segOn]}
                    >
                      {/* Written in its own language: not translated. */}
                      <Text style={[styles.segText, on && styles.segTextOn]}>
                        {l.label.startsWith('ال') ? 'ع' : l.label.slice(0, 2).toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            }
          />
          <ProfileRow
            icon="bell"
            title="Notifications"
            subtitle="Push · in-app · SMS"
            switchValue={p.notifications}
            onSwitch={p.setNotifications}
            last
          />
        </ProfileSection>

        {/* Support */}
        <ProfileSection title="Support">
          <ProfileRow
            icon="headset"
            title="Contact us"
            subtitle="An advisor for every question"
            onPress={p.go.contact}
          />
          <ProfileRow icon="help_circle" title="FAQ" onPress={p.comingSoon} />
          <ProfileRow icon="phone" title="Call customer support" onPress={p.callSupport} last />
        </ProfileSection>

        <ProfileSection>
          <ProfileRow icon="logout" title="Log out" tone="primary" onPress={p.logout} last />
        </ProfileSection>
        <ProfileSection>
          <ProfileRow icon="x_circle" title="Delete account" tone="danger" onPress={p.go.deleteAccount} last />
        </ProfileSection>

        <TranslatedText style={styles.version}>{`Version ${p.version} · Chaabi Assurances`}</TranslatedText>
        </View>
      </ScrollView>
      <Loader loading={p.loading || p.biometric.isLoading} opacity={0.2} />
    </>
  );
};

const AVATAR = widthPercentage(14);
const TILE_BG = '#E8F0F9';

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { backgroundColor: brandColors.background },
  content: { paddingBottom: heightPercentage(14) },
  identityWrap: { backgroundColor: '#FFFFFF', paddingHorizontal: mainpadding },
  identity: { alignItems: 'center', gap: widthPercentage(3.5), paddingVertical: heightPercentage(2) },
  brandLine: { flexDirection: 'row', height: 4 },
  brandLineBlue: { flex: 3, backgroundColor: brandColors.brandBlue },
  brandLineNavy: { flex: 7, backgroundColor: brandColors.headerNavy },
  body: { paddingHorizontal: mainpadding },
  avatar: {
    width: AVATAR * 1.15,
    height: AVATAR * 1.15,
    borderRadius: AVATAR,
    backgroundColor: brandColors.headerNavy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: widthPercentage(5.4), fontWeight: '700' },
  name: { color: brandColors.textPrimary, fontSize: widthPercentage(5), fontWeight: '700' },
  idLine: { color: brandColors.textSecondary, fontSize: widthPercentage(3.1), marginTop: 2 },
  verified: {
    backgroundColor: '#E6F5EF',
    borderRadius: widthPercentage(3),
    paddingHorizontal: widthPercentage(2.2),
    paddingVertical: 2,
    marginTop: heightPercentage(0.6),
  },
  verifiedText: { color: brandColors.successDark, fontSize: widthPercentage(2.9), fontWeight: '700' },

  summaryTitle: {
    color: brandColors.textPrimary,
    fontSize: widthPercentage(4.4),
    fontWeight: '700',
    marginTop: heightPercentage(2.5),
    marginBottom: heightPercentage(1.2),
    marginHorizontal: widthPercentage(1),
  },
  summary: { paddingVertical: widthPercentage(3.5) },
  stats: { gap: widthPercentage(2) },
  // All four tiles identical: same tint, same number size.
  stat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: TILE_BG,
    borderRadius: widthPercentage(3.5),
    paddingVertical: heightPercentage(1.4),
    paddingHorizontal: widthPercentage(1),
    minHeight: heightPercentage(9),
  },
  statValue: {
    color: brandColors.navy,
    fontSize: widthPercentage(5.2),
    fontWeight: '700',
    lineHeight: widthPercentage(6.8),
    textAlign: 'center',
  },
  statLabel: { color: brandColors.textSecondary, fontSize: widthPercentage(2.9), textAlign: 'center' },
  statement: {
    alignItems: 'center',
    gap: widthPercentage(3),
    marginTop: heightPercentage(1.2),
    backgroundColor: brandColors.background,
    borderRadius: widthPercentage(3.5),
    padding: widthPercentage(3),
  },
  statementTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(3.6), fontWeight: '700' },
  statementSub: { color: brandColors.textSecondary, fontSize: widthPercentage(2.9), marginTop: 2 },

  segment: {
    borderWidth: 1,
    borderColor: PROFILE_BORDER,
    borderRadius: widthPercentage(2.5),
    padding: 2,
    gap: 2,
  },
  segBtn: {
    minWidth: widthPercentage(9),
    paddingVertical: heightPercentage(0.5),
    alignItems: 'center',
    borderRadius: widthPercentage(2),
  },
  segOn: { backgroundColor: brandColors.headerNavy },
  segText: { color: brandColors.textSecondary, fontSize: widthPercentage(3.2), fontWeight: '700' },
  segTextOn: { color: '#FFFFFF' },

  version: {
    color: brandColors.iconInactive,
    fontSize: widthPercentage(2.9),
    textAlign: 'center',
    marginTop: heightPercentage(2.5),
  },
});

export default Profile;
