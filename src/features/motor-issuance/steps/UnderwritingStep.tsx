// A8 · Draft contract sent to underwriting: quote card, progress timeline,
//      contract summary and the agreements needed before paying.
// A9 · Underwriting decision:
//      approved            → same price, go to payment
//      approved_adjusted   → new price to accept (or decline)
//      more_documents      → upload what underwriting asks, then resubmit
//      rejected            → reason + back home
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import {
  Banner,
  InfoRow,
  money,
  PageTitle,
  Pill,
  Section,
  SummaryBar,
  TrText,
  useIssuanceStyles,
} from '../components/IssuanceUI';
import StepScaffold from '../components/StepScaffold';
import { pickFromCamera, pickFromLibrary } from '../components/pickFile';
import { getPaymentDeadline, getUnderwritingStatus, submitToUnderwriting } from '../api/motorIssuance.api';
import { formatAmount, getGuaranteesForPackage, USAGES } from '../data/catalog';
import { MotorIssuance } from '../hooks/useMotorIssuance';


const pad = (n: number) => String(n).padStart(2, '0');
const formatDateTime = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// Contract documents are not served yet; links say so instead of doing nothing.
const openDocument = (_key: string) =>
  Alert.alert('', 'The document will be available once the contracts service is connected.');

/* ---------- agreement checkbox with document links ---------- */

const Agreement = ({
  on,
  onPress,
  text,
  links,
}: {
  on: boolean;
  onPress: () => void;
  text: string;
  links: { key: string; label: string }[];
}) => {
  const { Colors, styles, row, align } = useIssuanceStyles();
  return (
    <View style={[row, styles.checkRow]}>
      <TouchableOpacity onPress={onPress} hitSlop={8} style={[styles.checkbox, on && styles.checkboxOn]}>
        {on && <BrandIcon name="check" size={14} color={Colors.white} />}
      </TouchableOpacity>
      <View style={styles.flex1}>
        <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
          <TranslatedText style={[styles.checkText, align]}>{text}</TranslatedText>
        </TouchableOpacity>
        <View style={[row, { flexWrap: 'wrap', gap: 10, marginTop: 4 }]}>
          {links.map(l => (
            <TouchableOpacity key={l.key} onPress={() => openDocument(l.key)}>
              <TranslatedText style={[styles.linkText, { textDecorationLine: 'underline' }]}>{l.label}</TranslatedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
};

/* ---------- step ---------- */

const UnderwritingStep = ({ issuance, onExit }: { issuance: MotorIssuance; onExit: () => void }) => {
  const { state, update, goTo, premium, finalPremium, selectedPackage, endDate } = issuance;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const [submitting, setSubmitting] = useState(false);

  const status = state.underwritingStatus;
  const decision = state.underwriting;
  const vehicle = state.vehicle!;
  const owner = state.owner!;
  const usageLabel = USAGES.find(u => u.key === state.usage)?.label ?? '';
  const approved = status === 'approved' || status === 'approved_adjusted';
  const agreed = state.acceptedTerms && state.acceptedDebit;

  // A8: arriving here sends the request (once).
  useEffect(() => {
    if (state.quoteNumber) return;
    let alive = true;
    setSubmitting(true);
    submitToUnderwriting()
      .then(res => alive && update({ quoteNumber: res.quoteNumber, submittedAt: res.submittedAt, underwritingStatus: 'pending' }))
      .finally(() => alive && setSubmitting(false));
    return () => {
      alive = false;
    };
  }, [state.quoteNumber, update]);

  // Wait for the decision while pending.
  useEffect(() => {
    if (status !== 'pending' || !state.quoteNumber) return;
    let alive = true;
    const extraDocsSent = Object.keys(state.extraDocuments).length > 0;
    getUnderwritingStatus(state.quoteNumber, owner.nationalId, premium, extraDocsSent).then(res => {
      if (alive) update({ underwritingStatus: res.status, underwriting: res });
    });
    return () => {
      alive = false;
    };
  }, [status, state.quoteNumber, state.extraDocuments, owner.nationalId, premium, update]);

  // The deadline is set once, when the customer accepts the offer.
  const goPay = async () => {
    const paymentDeadline = state.paymentDeadline ?? (await getPaymentDeadline(owner.nationalId));
    update({ paymentDeadline });
    goTo('payment');
  };

  const requested = decision?.requestedDocuments ?? [];
  const extraDone = requested.every(d => state.extraDocuments[d.key]);
  const setExtraDoc = (key: string, file?: { uri: string; name: string }) =>
    file && update({ extraDocuments: { ...state.extraDocuments, [key]: file } });
  const resubmit = () => update({ underwritingStatus: 'pending', underwriting: undefined });

  if (submitting || !status) {
    return (
      <StepScaffold>
        <View style={{ alignItems: 'center', marginTop: 80, gap: 12 }}>
          <ActivityIndicator size="large" color={Colors.secondary} />
          <TranslatedText style={styles.centerTitle}>Sending your request…</TranslatedText>
        </View>
      </StepScaffold>
    );
  }

  /* ----- bottom bar per state ----- */
  const bar =
    status === 'pending' ? (
      <SummaryBar priceLabel="Estimated premium" price={premium} cta="We are reviewing your request" disabled onPress={() => {}} />
    ) : approved ? (
      <SummaryBar
        priceLabel="Total"
        price={finalPremium}
        cta={status === 'approved_adjusted' ? 'Accept the new price and pay' : 'I agree, go to payment'}
        hint={agreed ? undefined : 'Accept the contract terms below to continue.'}
        disabled={!agreed}
        onPress={goPay}
      />
    ) : status === 'more_documents' ? (
      <SummaryBar
        cta={extraDone ? 'Send the documents' : 'Upload the requested documents'}
        disabled={!extraDone}
        onPress={resubmit}
      />
    ) : (
      <SummaryBar cta="Back to home" onPress={onExit} />
    );

  const statusPill =
    status === 'pending'
      ? { text: 'Under underwriting', tone: 'warning' as const }
      : approved
      ? { text: 'Approved', tone: 'success' as const }
      : status === 'more_documents'
      ? { text: 'Documents needed', tone: 'warning' as const }
      : { text: 'Rejected', tone: 'error' as const };

  const guaranteeCodes = getGuaranteesForPackage(state.packageId)
    .map(g => `${g.code} ${formatAmount(state.guaranteeAmounts[g.key] ?? g.defaultAmount)}`)
    .join(' · ');

  return (
    <StepScaffold bar={bar}>
      <PageTitle title="Draft contract" accent="and underwriting." />

      {/* Quote card */}
      <View style={styles.quoteCard}>
        <View style={[row, { justifyContent: 'space-between', alignItems: 'flex-start' }]}>
          <View>
            <TranslatedText style={[styles.quoteLabel, align]}>Quote number</TranslatedText>
            <Text style={[styles.quoteNumber, align]}>{state.quoteNumber}</Text>
          </View>
          <Pill {...statusPill} />
        </View>
        {status === 'approved_adjusted' && (
          <Text style={[styles.quoteLabel, align, { marginTop: 12, textDecorationLine: 'line-through' }]}>{money(premium)}</Text>
        )}
        <Text style={[styles.quotePrice, align, { marginTop: status === 'approved_adjusted' ? 0 : 12 }]}>{money(finalPremium)}</Text>
        <TranslatedText style={[styles.quoteLabel, align]}>{approved ? 'Final premium' : 'Estimated premium'}</TranslatedText>
      </View>

      {/* ----- A8 · pending ----- */}
      {status === 'pending' && (
        <>
          <Banner tone="warning" icon="clock" text="We received your request and our team is reviewing it now. No need to wait here, we will message you when it is done." />
          <Section title="Underwriting progress">
            {[
              { title: 'Request and documents sent', sub: formatDateTime(state.submittedAt), done: true },
              { title: 'Reviewing documents and vehicle', sub: 'In progress · usually within one working day', active: true },
              { title: 'Underwriting decision and price confirmation' },
              { title: 'Payment and policy issuance' },
            ].map((t, i, all) => (
              <View key={t.title} style={[row, styles.tlRow]}>
                <View style={styles.tlRail}>
                  <View style={[styles.tlDot, t.done && styles.tlDotDone, t.active && styles.tlDotActive]}>
                    {t.done ? (
                      <BrandIcon name="check" size={12} color={Colors.white} />
                    ) : t.active ? (
                      <BrandIcon name="clock" size={12} color={Colors.secondary} />
                    ) : null}
                  </View>
                  {i < all.length - 1 && <View style={[styles.tlLine, t.done && styles.tlLineDone]} />}
                </View>
                <View style={[styles.flex1, { paddingBottom: 12 }]}>
                  <TranslatedText style={[styles.tlTitle, align, !t.done && !t.active && styles.tlTitleMuted]}>{t.title}</TranslatedText>
                  {!!t.sub &&
                    (t.done ? (
                      <Text style={[styles.tlSub, align]}>{t.sub}</Text>
                    ) : (
                      <TranslatedText style={[styles.tlSub, align, t.active && styles.tlSubActive]}>{t.sub}</TranslatedText>
                    ))}
                </View>
              </View>
            ))}
          </Section>
        </>
      )}

      {/* ----- A9 · adjusted price ----- */}
      {status === 'approved_adjusted' && (
        <Section style={{ borderColor: '#F3D9A8' }} title="The price was adjusted" subtitle={decision?.adjustmentReason}>
          <InfoRow label="Estimated premium" value={money(premium)} />
          <InfoRow label="Final premium" value={money(finalPremium)} valueColor={Colors.warning} />
          <TouchableOpacity style={[styles.secondaryBtn, { flex: 0, marginTop: 10 }]} onPress={onExit}>
            <TranslatedText style={styles.secondaryBtnText}>Decline the offer</TranslatedText>
          </TouchableOpacity>
        </Section>
      )}

      {/* ----- A9 · more documents ----- */}
      {status === 'more_documents' && (
        <Section title="Additional documents needed" subtitle="Underwriting needs these documents before deciding." style={{ borderColor: '#F3D9A8' }}>
          {requested.map(doc => {
            const file = state.extraDocuments[doc.key];
            return (
              <View key={doc.key} style={[row, styles.docRow, file && styles.docRowDone]}>
                <View style={styles.docIcon}>
                  <BrandIcon name={file ? 'check_circle' : 'file_text'} size={18} color={file ? Colors.success : Colors.textMuted} />
                </View>
                <View style={styles.flex1}>
                  <TranslatedText style={[styles.docTitle, align]}>{doc.label}</TranslatedText>
                  {file ? (
                    <Text style={[styles.docHint, styles.docHintDone, align]} numberOfLines={1}>{file.name}</Text>
                  ) : (
                    <TranslatedText style={[styles.docHint, align]}>{doc.hint}</TranslatedText>
                  )}
                </View>
                <View style={[row, { gap: 6 }]}>
                  <TouchableOpacity style={styles.iconBtn} onPress={async () => setExtraDoc(doc.key, await pickFromCamera())}>
                    <BrandIcon name="camera" size={18} color={Colors.secondary} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.iconBtn} onPress={async () => setExtraDoc(doc.key, await pickFromLibrary())}>
                    <BrandIcon name="upload" size={18} color={Colors.secondary} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </Section>
      )}

      {/* ----- A9 · rejected ----- */}
      {status === 'rejected' && (
        <Section style={styles.errorCard} title="We cannot insure this vehicle" subtitle={decision?.rejectionReason}>
          <Banner tone="info" icon="info" text="You can visit a Chaabi branch or call us to discuss your request. Nothing was charged." />
        </Section>
      )}

      {/* ----- Contract summary ----- */}
      {status !== 'rejected' && (
        <Section>
          <View style={[row, { justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }]}>
            <View style={styles.flex1}>
              <TrText style={[styles.cardTitle, align]} params={{ quote: state.quoteNumber ?? '' }}>
                {approved ? 'Draft contract {quote}' : 'Draft contract (quote and review)'}
              </TrText>
              {status === 'approved' && (
                <TranslatedText style={[styles.cardSubtitle, align]}>Good news: we approved your request at the same price.</TranslatedText>
              )}
            </View>
            <TouchableOpacity onPress={() => openDocument('draft')} style={[row, { gap: 4, alignItems: 'center' }]}>
              <BrandIcon name="download" size={14} color={Colors.secondary} />
              <TranslatedText style={styles.linkText}>PDF</TranslatedText>
            </TouchableOpacity>
          </View>

          {approved ? (
            <>
              <InfoRow label="Package" value={`${selectedPackage?.id} · ${selectedPackage?.name ?? ''}`} />
              <InfoRow label="Guarantees" value={guaranteeCodes} />
              {!!decision?.notedDamage && <InfoRow label="Noted damage" value={decision.notedDamage} valueColor={Colors.warning} />}
              <InfoRow label="Period" value={`${state.startDate} – ${endDate}`} />
            </>
          ) : (
            <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
              {[
                ['Package', `${selectedPackage?.id} · ${selectedPackage?.name ?? ''}`],
                ['Usage', usageLabel],
                ['Insured value', `${state.insuredValue} MRU`],
                ['Vehicle', `${vehicle.makeModel} ${vehicle.year} · ${vehicle.plateNumber}`],
                ['Owner', `${owner.fullName} · ${owner.nationalId}`],
                ['Policy period', `${state.startDate} – ${endDate}`],
              ].map(([label, value]) => (
                <View key={label} style={styles.gridCell}>
                  <TranslatedText style={[styles.gridLabel, align]}>{label}</TranslatedText>
                  <Text style={[styles.gridValue, align]}>{value}</Text>
                </View>
              ))}
            </View>
          )}
        </Section>
      )}

      {/* ----- Agreements (needed before paying) ----- */}
      {(status === 'pending' || approved) && (
        <Section title="Read and accept before paying">
          <Agreement
            on={state.acceptedTerms}
            onPress={() => update({ acceptedTerms: !state.acceptedTerms })}
            text="I accept the draft contract, the special conditions and the general conditions of motor insurance."
            links={[
              { key: 'draft', label: 'Draft contract' },
              { key: 'special', label: 'Special conditions' },
              { key: 'general', label: 'General conditions' },
            ]}
          />
          <Agreement
            on={state.acceptedDebit}
            onPress={() => update({ acceptedDebit: !state.acceptedDebit })}
            text="I authorise Chaabi Assurances to debit the premium from my Bankily account when due."
            links={[{ key: 'mandate', label: 'Debit mandate' }]}
          />
        </Section>
      )}

      {status === 'pending' && (
        <TouchableOpacity style={[styles.secondaryBtn, { flex: 0, marginBottom: 12 }]} onPress={onExit}>
          <TranslatedText style={styles.secondaryBtnText}>Back to home · we will notify you</TranslatedText>
        </TouchableOpacity>
      )}
    </StepScaffold>
  );
};

export default UnderwritingStep;
