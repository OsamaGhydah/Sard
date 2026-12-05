// C3 · Review and submit: incident, parties and liability, attachments, consent.
import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { MOTOR_CLAIM_TEST_DATA as T } from '@/testData';
import { Banner, InfoRow, PageTitle, Section, StepScaffold, SummaryBar, useIssuanceStyles } from '@/features/motor-issuance';
import { submitMotorClaim } from '../api/motorClaim.api';
import { CAUSES, COVERS, DAMAGE_TYPES, LIABILITY_OPTIONS, PARTY_TYPES, RESULT_LABEL } from '../data/options';
import { ClaimScreen, MotorClaim } from '../hooks/useMotorClaim';
import type { Claim } from '@/features/claims';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';

// Values that are labels from our lists get translated; free text stays as is.
const tr = (s?: string) => (s ? translateKey(s) : '—');

const EditLink = ({ to, onPress }: { to: ClaimScreen; onPress: (s: ClaimScreen) => void }) => {
  const { styles } = useIssuanceStyles();
  return (
    <TouchableOpacity onPress={() => onPress(to)} hitSlop={8}>
      <TranslatedText style={styles.linkText}>Edit</TranslatedText>
    </TouchableOpacity>
  );
};

const ReviewStep = ({ claim, onSubmitted }: { claim: MotorClaim; onSubmitted: (c: Claim) => void }) => {
  const { data, update, policy, hasParties, liabilityPct, setScreen } = claim;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const submit = async () => {
    if (!policy) return;
    setSending(true);
    setFailed(false);
    try {
      onSubmitted(await submitMotorClaim(data, policy));
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  const cover = COVERS.find(c => c.key === data.cover)?.label;
  const cause = CAUSES.find(c => c.key === data.cause)?.label;
  const liability = LIABILITY_OPTIONS.find(l => l.value === data.liability)?.label;
  const partyName = data.party === 'other' ? data.otherName : T.owner.fullName;
  const partyPhone = data.party === 'other' ? data.otherPhone : T.owner.phone;
  const partyType = PARTY_TYPES.find(p => p.value === data.otherType)?.label;
  const damage = data.damageTypes.map(d => tr(DAMAGE_TYPES.find(x => x.key === d)?.label)).join(' · ');

  const header = (title: string, to: ClaimScreen) => (
    <View style={[row, { justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }]}>
      <View style={[row, { alignItems: 'center', gap: 8 }]}>
        <View style={styles.cardTitleBar} />
        <TranslatedText style={[styles.cardTitle, align]}>{title}</TranslatedText>
      </View>
      <EditLink to={to} onPress={setScreen} />
    </View>
  );

  return (
    <StepScaffold
      bar={
        <SummaryBar
          cta="Submit the claim"
          hint={data.confirmed ? undefined : 'Confirm the information below to submit.'}
          disabled={!data.confirmed}
          loading={sending}
          onPress={submit}
        />
      }
    >
      <PageTitle title="Review your" accent="claim." />
      <Banner tone="info" icon="info" text="We will send your claim to the claims department and notify you at every update." />

      <Section>
        {header('Incident details', 'incident')}
        <InfoRow label="Vehicle" value={policy ? `${policy.vehicle} · ${policy.plateNumber}` : '—'} />
        <InfoRow label="Policy" value={policy?.policyNumber ?? '—'} />
        <InfoRow label="Date and time" value={`${data.date} · ${data.time}`} />
        <InfoRow label="Cause" value={`${tr(cause)} · ${tr(data.result && RESULT_LABEL[data.result])}`} />
        <InfoRow label="Place" value={data.place} />
        <InfoRow label="Police report" value={data.policeReport || '—'} />
      </Section>

      <Section>
        {header('Parties and liability', 'parties')}
        <InfoRow label="Cover" value={tr(cover)} />
        {hasParties && (
          <>
            <InfoRow
              label="Party"
              value={data.party === 'other' ? `${tr('Third party')} · ${tr(partyType)}` : tr('Me / my vehicle')}
            />
            <InfoRow label="Name" value={partyName} />
            <InfoRow label="Phone" value={partyPhone} />
            {!!data.otherPolicy && <InfoRow label="Party's insurance" value={`${data.otherInsurer} · ${data.otherPolicy}`} />}
          </>
        )}
        <InfoRow label="Type of damage" value={damage} />
        {hasParties && <InfoRow label="Liability" value={`${tr(liability)} · ${liabilityPct}%`} />}
      </Section>

      <Section>
        {header('Attachments', 'incident')}
        <InfoRow label="Police report" value={data.policeReportFile?.name ?? '—'} />
        <InfoRow label="Damage photos" value={`${data.damagePhotos.length} ${tr('photos')}`} />
      </Section>

      <TouchableOpacity style={[row, styles.checkRow]} onPress={() => update({ confirmed: !data.confirmed })} activeOpacity={0.7}>
        <View style={[styles.checkbox, data.confirmed && styles.checkboxOn]}>
          {data.confirmed && <BrandIcon name="check" size={14} color={Colors.white} />}
        </View>
        <TranslatedText style={[styles.checkText, align]}>
          I confirm the information is correct and complete, and I agree to share it with the claims department.
        </TranslatedText>
      </TouchableOpacity>

      {failed && <Banner tone="error" text="We could not send your claim. Check your connection and try again." />}
    </StepScaffold>
  );
};

export default ReviewStep;
