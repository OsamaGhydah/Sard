import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import {
  BORDER,
  Card,
  DateField,
  Field,
  InfoNote,
  PrimaryAction,
  TextAction,
  useRow,
} from '@/features/travel/components/TravelForm';
import type { Traveller } from '@/features/travel/types';
import type { TripDetailsLogic } from '../useTripDetailsStep';

const initials = (name?: string) =>
  (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();

// One traveller: NID input -> lookup -> verified / not found (manual entry)
// / invalid / over the age limit.
const TravellerCard = ({
  index,
  traveller: t,
  logic,
}: {
  index: number;
  traveller: Traveller;
  logic: TripDetailsLogic;
}) => {
  const row = useRow();
  const isRTL = useRTLDirection();
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  const [manual, setManual] = useState({ fullName: t.fullName ?? '', birthDate: t.birthDate ?? '' });
  const ageIssue = logic.ageIssue(t);
  const overAge = !!ageIssue;
  const patch = (p: Partial<Traveller>) => logic.patchTraveller(t.key, p);

  const title = (
    <View style={[row, styles.titleRow]}>
      <TranslatedText style={styles.title}>Traveller</TranslatedText>
      <TranslatedText style={styles.title}>{` ${index + 1}`}</TranslatedText>
      {t.isHolder && <TranslatedText style={styles.holderTag}> · Policy holder</TranslatedText>}
    </View>
  );

  // ---- Verified (from the registry or entered by hand)
  if (t.status === 'verified') {
    return (
      <Card style={[styles.card, overAge && styles.cardWarn]}>
        {title}
        <View style={[row, styles.person]}>
          <View style={[styles.avatar, overAge && styles.avatarWarn]}>
            <TranslatedText style={[styles.avatarText, overAge && styles.avatarTextWarn]}>
              {initials(t.fullName)}
            </TranslatedText>
          </View>
          <View style={styles.flex}>
            <TranslatedText style={[styles.name, align]}>{t.fullName}</TranslatedText>
            <TranslatedText style={[styles.meta, align]}>
              {[t.birthDate, t.nationality, t.manual ? undefined : `NID ${t.nid}`]
                .filter(Boolean)
                .join(' · ')}
            </TranslatedText>
          </View>
          {!t.isHolder && (
            <TextAction
              label={overAge ? 'Remove' : 'Edit'}
              color={overAge ? brandColors.error : undefined}
              onPress={() =>
                patch({ status: 'empty', fullName: undefined, birthDate: undefined, manual: false })
              }
            />
          )}
        </View>
        {ageIssue && (
          <InfoNote
            tone="warning"
            text={ageIssue ?? ''}
          />
        )}
      </Card>
    );
  }

  // ---- Manual entry (NID not in the registry)
  if (t.status === 'manual') {
    return (
      <Card style={[styles.card, styles.cardActive]}>
        {title}
        <Field label="National ID" editable={false} value={t.nid} />
        <Field
          label="Full name"
          value={manual.fullName}
          onChangeText={fullName => setManual(m => ({ ...m, fullName }))}
        />
        <DateField
          label="Date of birth"
          value={manual.birthDate}
          maximumDate={new Date()}
          onChange={birthDate => setManual(m => ({ ...m, birthDate }))}
        />
        <PrimaryAction
          label="Save"
          disabled={!manual.fullName.trim() || !manual.birthDate}
          onPress={() => patch({ status: 'verified', manual: true, ...manual })}
        />
        <View style={styles.cancel}>
          <TextAction label="Cancel" color={brandColors.textSecondary} onPress={() => patch({ status: 'notFound' })} />
        </View>
      </Card>
    );
  }

  // ---- NID input + lookup states
  return (
    <Card style={styles.card}>
      {title}
      {t.status === 'loading' ? (
        <View style={[row, styles.loading]}>
          <ActivityIndicator color={brandColors.brandBlue} />
          <TranslatedText style={styles.meta}>Searching the national registry…</TranslatedText>
        </View>
      ) : (
        <>
          <View style={[row, styles.inputRow]}>
            <Field
              placeholder="Enter the 10-digit national ID"
              keyboardType="number-pad"
              maxLength={10}
              value={t.nid}
              error={t.status === 'invalid'}
              onChangeText={nid => patch({ nid, status: 'empty' })}
              style={[styles.flex, styles.noBottom]}
            />
            <PrimaryAction
              small
              variant="navy"
              label="Verify"
              disabled={!t.nid}
              onPress={() => logic.verifyTraveller(t)}
            />
          </View>
          {t.status === 'invalid' && (
            <InfoNote tone="error" text="Invalid national ID: it must be 10 digits and not already added." />
          )}
          {t.status === 'notFound' && (
            <>
              <InfoNote tone="warning" text="This national ID was not found in the registry. You can enter the traveller's details manually." />
              <View style={styles.cancel}>
                <TextAction label="Enter details manually" onPress={() => patch({ status: 'manual' })} />
              </View>
            </>
          )}
        </>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { marginBottom: heightPercentage(1.2) },
  cardActive: { borderColor: brandColors.brandBlue, borderWidth: 1.5 },
  cardWarn: { borderColor: '#F0C48A', backgroundColor: '#FFFBF4' },
  titleRow: { marginBottom: heightPercentage(1) },
  title: { color: brandColors.textPrimary, fontSize: widthPercentage(3.6), fontWeight: '700' },
  holderTag: { color: brandColors.textSecondary, fontSize: widthPercentage(3.2) },
  person: { alignItems: 'center', gap: widthPercentage(3) },
  avatar: {
    width: widthPercentage(10),
    height: widthPercentage(10),
    borderRadius: widthPercentage(5),
    backgroundColor: '#E6F5EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWarn: { backgroundColor: brandColors.warningBg },
  avatarText: { color: brandColors.successDark, fontWeight: '700', fontSize: widthPercentage(3.4) },
  avatarTextWarn: { color: brandColors.warning },
  name: { color: brandColors.textPrimary, fontSize: widthPercentage(3.8), fontWeight: '700' },
  meta: { color: brandColors.textSecondary, fontSize: widthPercentage(3) },
  inputRow: { gap: widthPercentage(2.5), alignItems: 'center' },
  noBottom: { marginBottom: 0 },
  loading: {
    alignItems: 'center',
    gap: widthPercentage(2),
    paddingVertical: heightPercentage(1.2),
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: BORDER,
    borderRadius: widthPercentage(3),
    paddingHorizontal: widthPercentage(3),
  },
  cancel: { alignItems: 'center', marginTop: heightPercentage(1.2) },
});

export default TravellerCard;
