// Request tracking: status + timeline.
//   5 · Recalculated: final premium vs estimate, underwriting note, offer validity,
//       reject / accept (refund) or accept and pay via Bankily (payment).
//   6 · Issued: endorsement number, policy, effective date, amount.
// Actions before accepting: download the offer, cancel the request.
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import JourneyHeader from '@/shared/ui/JourneyHeader';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import CodeInput from '@/shared/ui/CodeInput';
import { brandColors } from '@/shared/theme/brandTokens';
import { Navigators } from '@/shared/navigation/routes';
import { ActionButton, Banner, Field, InfoRow, Pill, Section, TrText, useIssuanceStyles } from '@/features/motor-issuance';
import {
  acceptEndorsement,
  cancelEndorsement,
  EndorsementError,
  getEndorsement,
  rejectEndorsement,
} from '../api/endorsement.api';
import EndorsementTimeline from '../components/EndorsementTimeline';
import { STATUS_META, TYPE_META, plainMoney, signedMoney } from '../data/labels';
import { Endorsement } from '../types';

type Props = NativeStackScreenProps<any>;

const comingSoon = () => Alert.alert('', translateKey('The document will be available once the endorsement service is connected.'));

export default function EndorsementDetailsScreen({ navigation, route }: Props) {
  const { number } = route.params as { number: string };
  const { Colors, styles: s, row, align } = useIssuanceStyles();
  const [e, setE] = useState<Endorsement>();
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('36 12 45 78');
  const [error, setError] = useState<string>();

  const load = useCallback(async () => setE(await getEndorsement(number)), [number]);
  useFocusEffect(
    useCallback(() => {
      load();
      // Pending requests: check again for the underwriting answer.
      const t = setInterval(load, 2000);
      return () => clearInterval(t);
    }, [load]),
  );

  const run = async (fn: () => Promise<Endorsement>) => {
    setBusy(true);
    setError(undefined);
    try {
      setE(await fn());
    } catch (err) {
      setCode('');
      setError(
        (err as EndorsementError).code === 'INVALID_PAYMENT_CODE'
          ? 'The payment code is incorrect or already used. Check it in Bankily and try again.'
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const confirmCancel = () =>
    Alert.alert(translateKey('Cancel the request?'), translateKey('Underwriting will stop working on it.'), [
      { text: translateKey('Keep'), style: 'cancel' },
      { text: translateKey('Cancel the request'), style: 'destructive', onPress: () => run(() => cancelEndorsement(number)) },
    ]);

  const header = (
    <JourneyHeader
      title="Request tracking"
      subtitle={e ? e.number : undefined}
      steps={[]}
      currentStep={0}
      icon="endorsement"
      onBack={() => navigation.goBack()}
    />
  );

  if (!e) {
    return (
      <CustomLayout background="tinted" statusBarStyle="light-content" screenStyle={styles.safeArea} screenContentStyle={styles.content} Header={header}>
        <ActivityIndicator style={{ marginTop: 60 }} color={Colors.secondary} />
      </CustomLayout>
    );
  }

  const amount = e.finalAmount ?? e.estimate;
  const refund = amount < 0;
  const st = STATUS_META[e.status];
  const canCancel = e.status === 'calculating' || e.status === 'underwriting' || e.status === 'awaiting_approval';

  return (
    <CustomLayout
      background="tinted"
      statusBarStyle="light-content"
      onBack={() => navigation.goBack()}
      screenStyle={styles.safeArea}
      screenContentStyle={styles.content}
      Header={header}
    >
      <ScrollView style={styles.page} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        {/* 6 · issued */}
        {e.status === 'issued' ? (
          <>
            <View style={s.successIconOuter}>
              <View style={s.successIconInner}>
                <BrandIcon name="check" size={28} color={Colors.white} />
              </View>
            </View>
            <TranslatedText style={s.centerTitle}>
              {e.type === 'end_early' ? 'Your policy was ended' : 'Endorsement issued'}
            </TranslatedText>
            <TranslatedText style={[s.centerSub, { marginBottom: 16 }]}>
              {e.type === 'end_early'
                ? 'The termination endorsement was issued; the refund is sent within 48 hours.'
                : 'Your policy was updated and the endorsement was sent to your email.'}
            </TranslatedText>
            <Section>
              <InfoRow label="Endorsement number" value={e.endorsementNumber ?? ''} />
              <InfoRow label="Policy" value={`${e.policyNumber} · ${e.vehicle}`} />
              <InfoRow label={e.type === 'end_early' ? 'Cover ends on' : 'Effective from'} value={e.effectiveDate ?? ''} />
              <InfoRow
                label={refund ? 'Refund' : 'Paid'}
                value={`${plainMoney(amount)} · Bankily`}
                valueColor={refund ? Colors.success : undefined}
              />
            </Section>
            <ActionButton name="View the policy" onPress={() => navigation.navigate(Navigators.PoliciesStackNavigator)} style={{ marginBottom: 10 }} />
            <TouchableOpacity style={[s.secondaryBtn, { flex: 0 }]} onPress={comingSoon}>
              <TranslatedText style={s.secondaryBtnText}>Download the endorsement (PDF)</TranslatedText>
            </TouchableOpacity>
          </>
        ) : (
          <>
            {/* Summary */}
            <View style={[s.card, { marginTop: 16 }]}>
              <View style={[row, { alignItems: 'flex-start', gap: 10 }]}>
                <View style={s.cardIcon}>
                  <BrandIcon name={TYPE_META[e.type].icon} size={18} color={Colors.secondary} />
                </View>
                <View style={s.flex1}>
                  <TranslatedText style={[s.docTitle, align]}>{TYPE_META[e.type].label}</TranslatedText>
                  <Text style={[s.docHint, align]}>{`${e.vehicle} · ${e.policyNumber}`}</Text>
                </View>
                <Pill text={st.label} tone={st.tone} />
              </View>
            </View>

            {/* 5 · recalculated */}
            {e.status === 'awaiting_approval' && (
              <Section title="Premium after recalculation" subtitle="Underwriting approved the change." style={{ borderColor: '#BFE3D3' }}>
                <View style={[row, { justifyContent: 'space-between', alignItems: 'center' }]}>
                  <TranslatedText style={s.docTitle}>{refund ? 'Final amount (refund)' : 'Final amount (to pay)'}</TranslatedText>
                  <Text style={[s.summaryPrice, { color: refund ? Colors.success : Colors.primary }]}>{signedMoney(amount)}</Text>
                </View>
                <InfoRow label="Initial estimate" value={signedMoney(e.estimate)} />
                {!!e.underwritingNote && (
                  <Banner
                    tone="info"
                    icon="info"
                    text={`${translateKey('Underwriting note:')} ${translateKey(e.underwritingNote)}`.replace('{fee}', String(Math.abs((e.finalAmount ?? 0) - e.estimate)))}
                  />
                )}
                {!!e.offerValidUntil && (
                  <TrText style={[s.hintText, align, { marginBottom: 12 }]} params={{ date: e.offerValidUntil }}>
                    {'Valid until {date}'}
                  </TrText>
                )}

                {!refund && (
                  <View style={[s.bankilyPanel, { marginBottom: 12 }]}>
                    <TranslatedText style={[s.docTitle, align, { marginBottom: 8 }]}>Pay with Bankily (B-PAY)</TranslatedText>
                    <Field label="Bankily phone number" icon="phone" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
                    <TranslatedText style={[s.fieldLabel, align]}>Payment code (OTP)</TranslatedText>
                    <CodeInput value={code} onChange={setCode} length={4} styles={{ ...s, codeBox: [s.codeBox, s.codeBoxBankily] }} />
                  </View>
                )}
                {!!error && <Banner tone="error" text={error} />}

                <ActionButton
                  name={refund ? 'Accept and issue the endorsement' : 'Accept and pay via Bankily'}
                  loading={busy}
                  disabled={!refund && code.length !== 4}
                  onPress={() => run(() => acceptEndorsement(number, code))}
                  style={{ marginBottom: 10 }}
                />
                <TouchableOpacity
                  style={[s.secondaryBtn, { flex: 0 }]}
                  disabled={busy}
                  onPress={() => run(() => rejectEndorsement(number))}
                >
                  <TranslatedText style={s.secondaryBtnText}>Reject the offer</TranslatedText>
                </TouchableOpacity>
              </Section>
            )}

            {(e.status === 'rejected' || e.status === 'cancelled') && (
              <Banner
                tone="error"
                text={e.status === 'rejected' ? 'You rejected the final premium. Your policy stays as it was.' : 'This request was cancelled. Your policy stays as it was.'}
              />
            )}

            <Section title="Request status">
              <EndorsementTimeline e={e} />
            </Section>

            {e.summary.length > 0 && (
              <Section title="Requested changes">
                {e.summary.map(x => (
                  <InfoRow key={x.label} label={x.label} value={`${translateKey(x.from)} → ${translateKey(x.to)}`} />
                ))}
              </Section>
            )}

            <Section title="Actions">
              <TouchableOpacity style={[row, s.refRow]} onPress={comingSoon}>
                <TranslatedText style={s.infoLabel}>Download the offer (PDF)</TranslatedText>
                <BrandIcon name="download" size={16} color={Colors.secondary} />
              </TouchableOpacity>
              {canCancel && (
                <TouchableOpacity style={[row, s.refRow, { borderBottomWidth: 0 }]} onPress={confirmCancel}>
                  <View>
                    <TranslatedText style={[s.infoLabel, { color: Colors.error }]}>Cancel the request</TranslatedText>
                    <TranslatedText style={s.docHint}>Available before you accept the final premium.</TranslatedText>
                  </View>
                  <BrandIcon name="x_circle" size={16} color={Colors.error} />
                </TouchableOpacity>
              )}
            </Section>
          </>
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
