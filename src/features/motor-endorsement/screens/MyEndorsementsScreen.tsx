// 0 · My endorsements (shared entry point): filters with counts, "final premium
// ready" banner, request cards with the premium difference, new request button.
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import JourneyHeader from '@/shared/ui/JourneyHeader';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { Routes } from '@/shared/navigation/routes';
import { ActionButton, Pill, TrText, useIssuanceStyles } from '@/features/motor-issuance';
import { listEndorsements } from '../api/endorsement.api';
import { STATUS_META, TYPE_META, signedMoney } from '../data/labels';
import { Endorsement } from '../types';

type Props = NativeStackScreenProps<any>;
type Filter = 'all' | 'underwriting' | 'awaiting_approval' | 'issued';

const inFilter = (e: Endorsement, f: Filter) =>
  f === 'all' ||
  (f === 'underwriting' && (e.status === 'underwriting' || e.status === 'calculating')) ||
  e.status === f;

export default function MyEndorsementsScreen({ navigation }: Props) {
  const { Colors, styles: s, row, align } = useIssuanceStyles();
  const [list, setList] = useState<Endorsement[]>();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');

  const load = useCallback(async () => {
    setList(await listEndorsements());
  }, []);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const open = (e: Endorsement) => navigation.navigate(Routes.MotorEndorsementDetails, { number: e.number });
  const waiting = (list ?? []).filter(e => e.status === 'awaiting_approval');
  const shown = (list ?? []).filter(e => inFilter(e, filter));
  const count = (f: Filter) => (list ?? []).filter(e => inFilter(e, f)).length;

  return (
    <CustomLayout
      background="tinted"
      statusBarStyle="light-content"
      onBack={() => navigation.goBack()}
      screenStyle={styles.safeArea}
      screenContentStyle={styles.content}
      Header={<JourneyHeader title="My endorsements" subtitle="Motor endorsements" steps={[]} currentStep={0} icon="endorsement" onBack={() => navigation.goBack()} />}
    >
      <ScrollView
        style={styles.page}
        contentContainerStyle={s.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      >
        <ActionButton name="Request a new endorsement" onPress={() => navigation.navigate(Routes.NewMotorEndorsement)} style={{ marginTop: 16, marginBottom: 12 }} />

        {waiting.length > 0 && (
          <TouchableOpacity
            style={[row, s.banner, { backgroundColor: '#E8F5EF', alignItems: 'flex-start' }]}
            onPress={() => (waiting.length === 1 ? open(waiting[0]) : setFilter('awaiting_approval'))}
          >
            <BrandIcon name="check_circle" size={18} color={Colors.successDark} />
            <View style={s.flex1}>
              <TrText style={[s.docTitle, align, { color: Colors.successDark }]} params={{ n: String(waiting.length) }}>
                {waiting.length === 1 ? 'The final premium is ready for 1 request' : 'The final premium is ready for {n} requests'}
              </TrText>
              <Text style={[s.docHint, align, { color: Colors.successDark }]}>
                {waiting.map(e => `${e.number} (${signedMoney(e.finalAmount ?? 0)})`).join(' · ')}
              </Text>
            </View>
            <TranslatedText style={s.linkText}>Review</TranslatedText>
          </TouchableOpacity>
        )}

        <View style={[row, s.filterRow]}>
          {([
            ['all', 'All'],
            ['underwriting', 'In review'],
            ['awaiting_approval', 'Awaiting you'],
            ['issued', 'Issued'],
          ] as [Filter, string][]).map(([f, label]) => {
            const active = f === filter;
            return (
              <TouchableOpacity key={f} style={[row, s.filterChip, active && s.filterChipActive]} onPress={() => setFilter(f)}>
                <TranslatedText style={[s.filterText, active && s.filterTextActive]}>{label}</TranslatedText>
                <Text style={[s.filterText, active && s.filterTextActive]}>{count(f)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {!list ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={Colors.secondary} />
        ) : shown.length === 0 ? (
          <TranslatedText style={[s.centerSub, { marginTop: 40 }]}>No endorsement requests here yet.</TranslatedText>
        ) : (
          shown.map(e => {
            const st = STATUS_META[e.status];
            const amount = e.finalAmount ?? e.estimate;
            return (
              <TouchableOpacity key={e.number} style={s.card} onPress={() => open(e)} activeOpacity={0.8}>
                <View style={[row, { alignItems: 'flex-start', gap: 10 }]}>
                  <View style={s.cardIcon}>
                    <BrandIcon name={TYPE_META[e.type].icon} size={18} color={Colors.secondary} />
                  </View>
                  <View style={s.flex1}>
                    <TranslatedText style={[s.docTitle, align]}>{TYPE_META[e.type].label}</TranslatedText>
                    <Text style={[s.docHint, align]}>{`${e.number} · ${e.vehicle} · ${e.policyNumber}`}</Text>
                  </View>
                  <Pill text={st.label} tone={st.tone} />
                </View>
                <View style={[row, { justifyContent: 'space-between', marginTop: 12 }]}>
                  <View>
                    <TranslatedText style={[s.gridLabel, align]}>{e.finalAmount !== undefined ? 'Final premium difference' : 'Premium difference'}</TranslatedText>
                    {e.status === 'calculating' ? (
                      <TranslatedText style={[s.gridValue, align]}>Being calculated</TranslatedText>
                    ) : (
                      <Text style={[s.gridValue, align, { color: amount < 0 ? Colors.success : Colors.primary }]}>{signedMoney(amount)}</Text>
                    )}
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <TranslatedText style={s.gridLabel}>Request date</TranslatedText>
                    <Text style={s.gridValue}>{e.requestedAt}</Text>
                  </View>
                </View>
                <View style={[row, { justifyContent: 'flex-end', marginTop: 8, gap: 4, alignItems: 'center' }]}>
                  <TranslatedText style={s.linkText}>{e.status === 'awaiting_approval' ? 'Review' : 'Track'}</TranslatedText>
                  <BrandIcon name="chevron_right" size={14} color={Colors.secondary} />
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </CustomLayout>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: brandColors.headerNavy },
  content: { backgroundColor: brandColors.background },
  page: { flex: 1, backgroundColor: brandColors.background },
});
