import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import JourneyHeader from '@/shared/ui/JourneyHeader';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import Fonts from '@/shared/theme/typography';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { Routes } from '@/shared/navigation/routes';
import ClaimCard from '@/features/claims/components/ClaimCard/ClaimCard';
import { BORDER, Button, Card, Footer, IconTile, useDir } from '@/features/claims/components/ClaimsUI';
import { listClaims } from '@/features/claims/api/claimsMock.api';
import { formatAmount, STATUS_META } from '@/features/claims/utils/claimHelpers';
import type { Claim, ClaimStatus } from '@/features/claims/types';

type Filter = 'all' | ClaimStatus;
const FILTERS: Filter[] = ['all', 'review', 'missingDocs', 'paid', 'rejected'];

// Claims list (design): stats, status filters, cards, "New claim".
// Runs on test data (claimsMock.api). Empty state when there is none.
export default function TrackClaimsScreen() {
  const navigation: any = useNavigation();
  const { row, align } = useDir();
  const [claims, setClaims] = useState<Claim[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState<string | null>(null);

  const load = useCallback(async () => setClaims(await listClaims()), []);
  // Reload on focus: a claim just submitted shows up.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const list = useMemo(() => claims ?? [], [claims]);
  const stats = useMemo(
    () => ({
      inProgress: list.filter(c => c.status === 'review' || c.status === 'missingDocs').length,
      paid: list.filter(c => c.status === 'paid').reduce((s, c) => s + c.amount, 0),
      waitingDocs: list.filter(c => c.status === 'missingDocs').length,
    }),
    [list],
  );

  const q = (search ?? '').trim().toLowerCase();
  const shown = list.filter(
    c =>
      (filter === 'all' || c.status === filter) &&
      (!q || c.claimNo.toLowerCase().includes(q) || c.travellerName.toLowerCase().includes(q)),
  );

  // Ask which kind of claim: motor (own journey) or travel.
  const newClaim = () =>
    Alert.alert(translateKey('New claim'), translateKey('Which policy is the claim on?'), [
      { text: translateKey('Motor'), onPress: () => navigation.navigate(Routes.NewMotorClaim) },
      { text: translateKey('Travel'), onPress: () => navigation.navigate(Routes.NewClaim) },
      { text: translateKey('Cancel'), style: 'cancel' },
    ]);
  const open = (c: Claim) => navigation.navigate(Routes.ClaimDetails, { claimNo: c.claimNo });

  const header = (
    <JourneyHeader
      title="Claims"
      steps={[]}
      currentStep={0}
      icon="search"
      onIconPress={() => setSearch(s => (s === null ? '' : null))}
      onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
    />
  );

  const empty = claims !== null && list.length === 0;

  return (
    <CustomLayout
      background="tinted"
      statusBarStyle="light-content"
      screenStyle={styles.safeArea}
      screenContentStyle={styles.page}
      Header={header}
    >
      {claims === null ? (
        <ActivityIndicator style={styles.loading} color={brandColors.brandBlue} />
      ) : empty ? (
        <View style={styles.content}>
          <Card style={styles.empty}>
            <IconTile name="file_text" size={widthPercentage(14)} />
            <TranslatedText style={styles.emptyTitle}>No claims yet</TranslatedText>
            <TranslatedText style={styles.emptyText}>
              You can make a claim on any active travel policy and attach the documents from your phone.
            </TranslatedText>
            <Button label="+ New claim" onPress={newClaim} style={styles.emptyButton} />
          </Card>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {search !== null && (
              <View style={[row, styles.search]}>
                <BrandIcon name="search" size={widthPercentage(4.6)} color={brandColors.iconInactive} />
                <TextInput
                  autoFocus
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Claim number or traveller"
                  placeholderTextColor={brandColors.iconInactive}
                  style={[styles.searchInput, align]}
                />
              </View>
            )}

            {/* Stats */}
            <View style={[row, styles.stats]}>
              {[
                { value: String(stats.inProgress), label: 'In progress' },
                { value: formatAmount(stats.paid), label: 'MRU paid' },
                { value: String(stats.waitingDocs), label: 'Waiting for your documents' },
              ].map(s => (
                <View key={s.label} style={styles.stat}>
                  <TranslatedText style={styles.statValue}>{s.value}</TranslatedText>
                  <TranslatedText style={styles.statLabel} numberOfLines={2}>
                    {s.label}
                  </TranslatedText>
                </View>
              ))}
            </View>

            {/* Filters */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[row, styles.filters]}
            >
              {FILTERS.map(f => {
                const on = f === filter;
                const count = f === 'all' ? list.length : list.filter(c => c.status === f).length;
                return (
                  <TouchableOpacity
                    key={f}
                    onPress={() => setFilter(f)}
                    style={[styles.chip, on && styles.chipOn]}
                    activeOpacity={0.85}
                  >
                    <TranslatedText style={[styles.chipText, on && styles.chipTextOn]}>
                      {f === 'all' ? `All ${count}` : STATUS_META[f].label}
                    </TranslatedText>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {shown.map(c => (
              <ClaimCard key={c.claimNo} claim={c} onPress={() => open(c)} />
            ))}
            {shown.length === 0 && (
              <TranslatedText style={styles.none}>No claim matches this filter.</TranslatedText>
            )}
          </ScrollView>
          <Footer>
            <Button label="+ New claim" onPress={newClaim} />
          </Footer>
        </>
      )}
    </CustomLayout>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: brandColors.headerNavy },
  page: { backgroundColor: brandColors.background },
  loading: { marginTop: heightPercentage(10) },
  content: { paddingHorizontal: mainpadding, paddingTop: heightPercentage(2), paddingBottom: heightPercentage(2) },
  search: {
    alignItems: 'center',
    gap: widthPercentage(2),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    paddingHorizontal: widthPercentage(3.5),
    height: heightPercentage(5.8),
    marginBottom: heightPercentage(1.5),
  },
  searchInput: { flex: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.8), fontFamily: Fonts.primary, paddingVertical: 0 },
  stats: { gap: widthPercentage(2.5) },
  stat: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    paddingVertical: heightPercentage(1.4),
    paddingHorizontal: widthPercentage(1.5),
    alignItems: 'center',
  },
  statValue: { color: brandColors.navy, fontSize: widthPercentage(5), fontWeight: '700' },
  statLabel: { color: brandColors.textSecondary, fontSize: widthPercentage(2.8), textAlign: 'center', marginTop: 2 },
  filters: { gap: widthPercentage(2), paddingVertical: heightPercentage(1.8) },
  chip: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(5),
    paddingHorizontal: widthPercentage(3.5),
    paddingVertical: heightPercentage(0.7),
    backgroundColor: '#FFFFFF',
  },
  chipOn: { backgroundColor: brandColors.headerNavy, borderColor: brandColors.headerNavy },
  chipText: { color: brandColors.textSecondary, fontSize: widthPercentage(3.2) },
  chipTextOn: { color: '#FFFFFF', fontWeight: '700' },
  none: { color: brandColors.textSecondary, fontSize: widthPercentage(3.3), textAlign: 'center', marginTop: heightPercentage(3) },
  empty: { alignItems: 'center', paddingVertical: heightPercentage(4) },
  emptyTitle: {
    color: brandColors.textPrimary,
    fontSize: widthPercentage(4.6),
    fontWeight: '700',
    marginTop: heightPercentage(1.5),
  },
  emptyText: {
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3.3),
    textAlign: 'center',
    lineHeight: widthPercentage(5),
    marginTop: heightPercentage(0.8),
    paddingHorizontal: widthPercentage(4),
  },
  emptyButton: { alignSelf: 'stretch', marginTop: heightPercentage(2.5) },
});
