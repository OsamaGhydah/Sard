// A11 · Policy issued: summary, documents to download (certificate with QR first),
// links to "My policies" / home, and the 15-day withdrawal note.
import React, { useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { ActionButton, Banner, money, Section, TrText, useIssuanceStyles } from '../components/IssuanceUI';
import StepScaffold from '../components/StepScaffold';
import { downloadPolicyDocument } from '../api/motorIssuance.api';
import { MotorIssuance } from '../hooks/useMotorIssuance';

type Props = {
  issuance: MotorIssuance;
  onHome: () => void;
  onViewPolicies: () => void;
};

type DocState = 'idle' | 'loading' | 'done';

const IssuedStep = ({ issuance, onHome, onViewPolicies }: Props) => {
  const { state, finalPremium: premium, selectedPackage, endDate } = issuance;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const v = state.vehicle!;
  const [docState, setDocState] = useState<Record<string, DocState>>({});

  const docs: { key: string; title: string; sub: string; params?: Record<string, string>; primary?: boolean }[] = [
    { key: 'attestation', title: 'Insurance certificate (e-Attestation)', sub: 'Includes a QR code for any roadside check · PDF', primary: true },
    { key: 'special', title: 'Special conditions (CP)', sub: 'Includes the damage noted at subscription' },
    {
      key: 'notice',
      title: 'Package guide (Notice)',
      sub: 'Package {n} · guarantees, deductibles, exclusions',
      params: { n: String(selectedPackage?.id ?? '') },
    },
    {
      key: 'receipt',
      title: 'Premium receipt (Quittance)',
      sub: '{amount} · {ref}',
      params: { amount: money(premium), ref: state.paymentReference ?? '' },
    },
    { key: 'due', title: "Next due notice (Avis d'échéance)", sub: 'Renewal date {date}', params: { date: endDate } },
  ];

  const download = async (key: string) => {
    setDocState(s => ({ ...s, [key]: 'loading' }));
    try {
      await downloadPolicyDocument(state.policyNumber ?? '', key);
      setDocState(s => ({ ...s, [key]: 'done' }));
    } catch {
      setDocState(s => ({ ...s, [key]: 'idle' }));
    }
  };
  const downloadAll = async () => {
    setDocState(Object.fromEntries(docs.map(d => [d.key, 'loading' as DocState])));
    await downloadPolicyDocument(state.policyNumber ?? '', 'all');
    setDocState(Object.fromEntries(docs.map(d => [d.key, 'done' as DocState])));
  };
  const allLoading = docs.every(d => docState[d.key] === 'loading');

  return (
    <StepScaffold>
      <View style={styles.successIconOuter}>
        <View style={styles.successIconInner}>
          <BrandIcon name="check" size={28} color={Colors.white} />
        </View>
      </View>
      <TranslatedText style={styles.centerTitle}>Your policy was issued successfully!</TranslatedText>
      <TrText
        style={[styles.centerSub, { marginBottom: 16 }]}
        params={{ vehicle: `${v.makeModel} ${v.year} · ${v.plateNumber}`, from: state.startDate, to: endDate }}
      >
        {'{vehicle} is insured from {from} to {to}. We sent a copy of the documents to your email and phone.'}
      </TrText>

      {/* Summary */}
      <Section>
        <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
          {[
            ['Policy number', state.policyNumber ?? ''],
            ['Package', selectedPackage?.name ?? ''],
            ['Amount paid', money(premium)],
            ['Payment reference', state.paymentReference ?? ''],
          ].map(([label, value], i) => (
            <View key={label} style={styles.gridCell}>
              <TranslatedText style={[styles.gridLabel, align]}>{label}</TranslatedText>
              {/* The package name is a translation key; the others are values. */}
              {i === 1 ? (
                <TranslatedText style={[styles.gridValue, align]}>{value}</TranslatedText>
              ) : (
                <Text style={[styles.gridValue, align]}>{value}</Text>
              )}
            </View>
          ))}
        </View>
      </Section>

      {/* Documents */}
      <Section title="Your documents" subtitle="Download them now or find them later in “My policies”.">
        <ActionButton name="Download all documents" onPress={downloadAll} loading={allLoading} style={{ marginBottom: 12 }} />
        {docs.map(d => {
          const st = docState[d.key] ?? 'idle';
          return (
            <View
              key={d.key}
              style={[
                row,
                styles.docRow,
                {
                  borderStyle: 'solid',
                  borderColor: d.primary ? '#C9DEF2' : '#EEF1F4',
                  backgroundColor: d.primary ? '#F4F9FE' : '#F8FAFB',
                },
              ]}
            >
              <View style={[styles.docIcon, d.primary && { backgroundColor: Colors.secondary }]}>
                <BrandIcon name="file_text" size={18} color={d.primary ? Colors.white : Colors.secondary} />
              </View>
              <View style={styles.flex1}>
                <TranslatedText style={[styles.docTitle, align]}>{d.title}</TranslatedText>
                <TrText style={[styles.docHint, align]} params={d.params}>{d.sub}</TrText>
              </View>
              <TouchableOpacity
                style={[row, styles.downloadBtn, st === 'done' && { borderColor: '#BFE3D3' }]}
                onPress={() => download(d.key)}
                disabled={st === 'loading'}
              >
                {st === 'loading' ? (
                  <ActivityIndicator size="small" color={Colors.secondary} />
                ) : (
                  <>
                    <BrandIcon
                      name={st === 'done' ? 'check_circle' : 'download'}
                      size={14}
                      color={st === 'done' ? Colors.success : Colors.secondary}
                    />
                    <TranslatedText style={[styles.linkText, st === 'done' && { color: Colors.success }]}>
                      {st === 'done' ? 'Saved' : 'Download'}
                    </TranslatedText>
                  </>
                )}
              </TouchableOpacity>
            </View>
          );
        })}
      </Section>

      <View style={[row, { gap: 10, marginBottom: 16 }]}>
        <TouchableOpacity style={styles.secondaryBtn} onPress={onViewPolicies}>
          <TranslatedText style={styles.secondaryBtnText}>View policy in “My policies”</TranslatedText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={onHome}>
          <TranslatedText style={styles.secondaryBtnText}>Back to home</TranslatedText>
        </TouchableOpacity>
      </View>

      <Banner tone="warning" icon="info" text="Changed your mind? You can withdraw within 15 days of issuance, as long as you have not made a claim." />
    </StepScaffold>
  );
};

export default IssuedStep;
