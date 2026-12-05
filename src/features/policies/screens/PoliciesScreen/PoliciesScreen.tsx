// "My policies" tab: every policy with its status and the actions that apply
// to it (claim, endorsement, certificate, renew). Same header and look as the
// claims list. Data: POLICIES_TEST_DATA until the policies API is wired.
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import JourneyHeader from '@/shared/ui/JourneyHeader';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { brandColors } from '@/shared/theme/brandTokens';
import { Routes } from '@/shared/navigation/routes';
import { POLICIES_TEST_DATA } from '@/testData';
import { Pill, TrText, useIssuanceStyles } from '@/features/motor-issuance';

type Policy = (typeof POLICIES_TEST_DATA.policies)[number];
type Kind = Policy['kind'];
type Filter = 'all' | Kind;

const KIND_META: Record<Kind, { label: string; icon: BrandIconName }> = {
  motor: { label: 'Motor', icon: 'car' },
  travel: { label: 'Travel', icon: 'plane' },
  medical: { label: 'Health', icon: 'stethoscope' },
};

const DAY = 86400000;
const parse = (s: string) => {
  const [d, m, y] = s.split('/').map(Number);
  return new Date(y, m - 1, d);
};
const money = (n: number) => `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')} MRU`;

const statusOf = (p: Policy) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysLeft = Math.round((parse(p.endDate).getTime() - today.getTime()) / DAY);
  if (daysLeft < 0) return { key: 'expired' as const, daysLeft };
  if (daysLeft <= POLICIES_TEST_DATA.expiringSoonDays) return { key: 'expiring' as const, daysLeft };
  return { key: 'active' as const, daysLeft };
};

const certificateSoon = () =>
  Alert.alert('', translateKey('The certificate will be available once the policies service is connected.'));

const PoliciesScreen = ({ navigation }: any) => {
  const { Colors, styles: s, row, align } = useIssuanceStyles();
  const [filter, setFilter] = useState<Filter>('all');
  const list = POLICIES_TEST_DATA.policies;

  const stats = useMemo(() => {
    const st = list.map(statusOf);
    return {
      active: st.filter(x => x.key !== 'expired').length,
      expiring: st.filter(x => x.key === 'expiring').length,
      expired: st.filter(x => x.key === 'expired').length,
    };
  }, [list]);

  // Active first, then expiring, expired last.
  const order = { expiring: 0, active: 1, expired: 2 };
  const shown = list
    .filter(p => filter === 'all' || p.kind === filter)
    .sort((a, b) => order[statusOf(a).key] - order[statusOf(b).key]);

  const actionsFor = (p: Policy, expired: boolean) => {
    if (expired) {
      return p.kind === 'motor'
        ? [{ key: 'renew', icon: 'shield_check' as BrandIconName, label: 'Renew', onPress: () => navigation.navigate(Routes.NewMotor) }]
        : [];
    }
    const claim = {
      key: 'claim',
      icon: 'accident' as BrandIconName,
      label: 'Claim',
      onPress: () => navigation.navigate(p.kind === 'motor' ? Routes.NewMotorClaim : Routes.NewClaim),
    };
    const endorsement = {
      key: 'endorsement',
      icon: 'endorsement' as BrandIconName,
      label: 'Endorsement',
      onPress: () => navigation.navigate(Routes.NewMotorEndorsement, { policyNumber: p.policyNo }),
    };
    const certificate = { key: 'certificate', icon: 'certificate' as BrandIconName, label: 'Certificate', onPress: certificateSoon };
    if (p.kind === 'motor') return [claim, endorsement, certificate];
    if (p.kind === 'travel') return [claim, certificate];
    return [certificate];
  };

  return (
    <CustomLayout
      background="tinted"
      statusBarStyle="light-content"
      screenStyle={styles.safeArea}
      screenContentStyle={styles.page}
      Header={
        <JourneyHeader
          title="My policies"
          steps={[]}
          currentStep={0}
          icon="shield"
          onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        />
      }
    >
      <ScrollView contentContainerStyle={[s.scroll, { paddingTop: 16 }]} showsVerticalScrollIndicator={false}>
        {/* Stats */}
        <View style={[row, { gap: 10 }]}>
          {[
            { value: stats.active, label: 'Active' },
            { value: stats.expiring, label: 'Expiring soon' },
            { value: stats.expired, label: 'Expired' },
          ].map(x => (
            <View key={x.label} style={[s.card, s.flex1, { alignItems: 'center', paddingVertical: 12, marginBottom: 0 }]}>
              <Text style={[s.summaryPrice, { fontSize: 22 }]}>{x.value}</Text>
              <TranslatedText style={s.tileHint}>{x.label}</TranslatedText>
            </View>
          ))}
        </View>

        {/* Motor endorsements entry */}
        <TouchableOpacity
          style={[row, s.card, { alignItems: 'center', gap: 10, marginTop: 12 }]}
          onPress={() => navigation.navigate(Routes.MotorEndorsements)}
        >
          <View style={s.cardIcon}>
            <BrandIcon name="endorsement" size={18} color={Colors.secondary} />
          </View>
          <View style={s.flex1}>
            <TranslatedText style={[s.docTitle, align]}>My endorsements</TranslatedText>
            <TranslatedText style={[s.docHint, align]}>Track your change requests and approve final premiums</TranslatedText>
          </View>
          <BrandIcon name="chevron_right" size={16} color={Colors.secondary} />
        </TouchableOpacity>

        {/* Filters */}
        <View style={[row, s.filterRow]}>
          {(['all', 'motor', 'travel', 'medical'] as Filter[]).map(f => {
            const active = f === filter;
            const n = f === 'all' ? list.length : list.filter(p => p.kind === f).length;
            return (
              <TouchableOpacity
                key={f}
                style={[row, s.filterChip, active && s.filterChipActive]}
                onPress={() => setFilter(f)}
              >
                <TranslatedText style={[s.filterText, active && s.filterTextActive]}>{f === 'all' ? 'All' : KIND_META[f].label}</TranslatedText>
                <Text style={[s.filterText, active && s.filterTextActive]}>{n}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Policies */}
        {shown.map(p => {
          const st = statusOf(p);
          const expired = st.key === 'expired';
          const actions = actionsFor(p, expired);
          return (
            <View key={p.policyNo} style={[s.card, expired && { opacity: 0.85 }]}>
              <View style={[row, { alignItems: 'flex-start', gap: 10 }]}>
                <View style={[s.tileIcon, !expired && s.tileIconActive]}>
                  <BrandIcon name={KIND_META[p.kind].icon} size={18} color={expired ? Colors.iconInactive : Colors.white} />
                </View>
                <View style={s.flex1}>
                  <TranslatedText style={[s.docTitle, align]}>{p.title}</TranslatedText>
                  <Text style={[s.docHint, align]}>{`${p.policyNo} · ${p.subtitle}`}</Text>
                </View>
                {st.key === 'active' && <Pill text="Active" tone="success" />}
                {st.key === 'expired' && <Pill text="Expired" tone="error" />}
                {st.key === 'expiring' && (
                  <View style={[s.pill, { backgroundColor: Colors.warningBg }]}>
                    <TrText style={[s.pillText, { color: Colors.warning }]} params={{ n: String(st.daysLeft) }}>
                      {'Expires in {n} days'}
                    </TrText>
                  </View>
                )}
              </View>

              <View style={[row, { flexWrap: 'wrap', gap: 8, marginTop: 12 }]}>
                {[
                  ['Plan', translateKey(p.plan)],
                  ['Period', `${p.startDate} – ${p.endDate}`],
                  ['Annual premium', money(p.premium)],
                ].map(([label, value]) => (
                  <View key={label} style={s.gridCell}>
                    <TranslatedText style={[s.gridLabel, align]}>{label}</TranslatedText>
                    <Text style={[s.gridValue, align]}>{value}</Text>
                  </View>
                ))}
              </View>

              {actions.length > 0 && (
                <View style={[row, { gap: 8, marginTop: 12 }]}>
                  {actions.map(a => (
                    <TouchableOpacity key={a.key} style={[row, s.downloadBtn, s.flex1, { justifyContent: 'center', paddingVertical: 9 }]} onPress={a.onPress}>
                      <BrandIcon name={a.icon} size={15} color={Colors.secondary} />
                      <TranslatedText style={s.linkText} numberOfLines={1}>{a.label}</TranslatedText>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </CustomLayout>
  );
};

const styles = StyleSheet.create({
  safeArea: { backgroundColor: brandColors.headerNavy },
  page: { backgroundColor: brandColors.background },
});

export default PoliciesScreen;
