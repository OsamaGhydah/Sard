import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { TRAVEL_TEST_DATA } from '@/testData';
import {
  Badge,
  BORDER,
  Card,
  DateField,
  Field,
  InfoNote,
  PrimaryAction,
  TextAction,
  useRow,
} from '@/features/travel/components/TravelForm';
import { Avatar, InfoGrid } from '@/features/travel/components/TravelWidgets';
import { readPassport } from '@/features/travel/api/travelMock.api';
import type { Traveller } from '@/features/travel/types';
import { passportState } from './passportRules';

// 'manual' = full passport form (no passport yet / back from the scanner)
// 'edit'   = fix the name or birth date after a scan
export type PassportFormMode = 'manual' | 'edit';

type Draft = Partial<Pick<
  Traveller,
  'fullName' | 'nid' | 'passportNo' | 'passportExpiry' | 'birthDate' | 'gender' | 'nationality'
>>;

// One traveller's passport. States (design):
//   required -> scan | upload photo | manual entry
//   complete -> details grid (tap the card to edit name / birth date)
//   expiring -> red expiry cell, warning, "scan another passport"
const PassportCard = ({
  traveller: t,
  returnDate,
  form,
  onOpenForm,
  onCloseForm,
  onScan,
  onSave,
}: {
  traveller: Traveller;
  returnDate?: string;
  form: PassportFormMode | null;
  onOpenForm: (mode: PassportFormMode) => void;
  onCloseForm: () => void;
  onScan: () => void;
  onSave: (p: Partial<Traveller>) => void;
}) => {
  const row = useRow();
  const isRTL = useRTLDirection();
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  const state = passportState(t, returnDate);
  const [uploading, setUploading] = useState(false);
  const [draft, setDraft] = useState<Draft>({});
  const set = (p: Draft) => setDraft(d => ({ ...d, ...p }));

  // Prefill each time a form opens (from the card or from the scanner).
  useEffect(() => {
    if (form)
      setDraft({
        fullName: t.fullName,
        nid: t.nid,
        passportNo: t.passportNo,
        passportExpiry: t.passportExpiry,
        birthDate: t.birthDate,
        gender: t.gender,
        nationality: t.nationality ?? 'Mauritanian',
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  const upload = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 });
    if (res.didCancel) return;
    setUploading(true);
    const p = await readPassport(t.nid);
    setUploading(false);
    onSave({ ...p, nid: t.nid, passportSource: 'upload' });
  };

  const tone = form ? 'info' : state === 'complete' ? 'success' : state === 'expiring' ? 'warning' : 'info';
  const header = (
    <View style={[row, styles.head]}>
      <Avatar name={t.fullName} tone={tone} />
      <View style={styles.flex}>
        <TranslatedText style={[styles.name, align]}>{t.fullName}</TranslatedText>
        <TranslatedText style={[styles.meta, align]}>{`National ID ${t.nid}`}</TranslatedText>
      </View>
      {form === 'manual' ? (
        <Badge text="Manual entry" tone="info" />
      ) : form === 'edit' ? (
        <Badge text="Edit" tone="info" />
      ) : state === 'complete' ? (
        <Badge text="Complete" />
      ) : state === 'expiring' ? (
        <Badge text="Not valid" tone="error" />
      ) : (
        <Badge text="Required" tone="warning" />
      )}
    </View>
  );

  const saveButtons = (valid: boolean, source?: Traveller['passportSource']) => (
    <>
      <PrimaryAction
        label="Save"
        disabled={!valid}
        onPress={() => {
          onSave(source ? { ...draft, passportSource: source } : draft);
          onCloseForm();
        }}
        style={styles.save}
      />
      <View style={styles.center}>
        <TextAction
          label={form === 'manual' ? 'Back to scan' : 'Cancel'}
          onPress={onCloseForm}
        />
      </View>
    </>
  );

  // ---- Edit after a scan: name and birth date only
  if (form === 'edit') {
    return (
      <Card style={[styles.card, styles.cardActive]}>
        {header}
        <View style={styles.form}>
          <Field label="Full name" icon="person" value={draft.fullName} onChangeText={fullName => set({ fullName })} />
          <DateField
            label="Date of birth"
            value={draft.birthDate}
            maximumDate={new Date()}
            onChange={birthDate => set({ birthDate })}
          />
          {saveButtons(!!(draft.fullName?.trim() && draft.birthDate))}
        </View>
      </Card>
    );
  }

  // ---- Manual entry: every passport field
  if (form === 'manual') {
    const valid = !!(
      draft.fullName?.trim() &&
      draft.passportNo &&
      draft.passportExpiry &&
      draft.nid &&
      draft.birthDate &&
      draft.gender &&
      draft.nationality
    );
    return (
      <Card style={[styles.card, styles.cardActive]}>
        {header}
        <View style={styles.form}>
          <Field label="Full name" icon="person" value={draft.fullName} onChangeText={fullName => set({ fullName })} />
          <View style={[row, styles.pair]}>
            <Field
              label="Passport number"
              icon="passport"
              autoCapitalize="characters"
              value={draft.passportNo}
              onChangeText={passportNo => set({ passportNo: passportNo.toUpperCase() })}
              style={styles.flex}
            />
            <DateField
              label="Passport expiry date"
              value={draft.passportExpiry}
              minimumDate={new Date()}
              onChange={passportExpiry => set({ passportExpiry })}
              style={styles.flex}
            />
          </View>
          <View style={[row, styles.pair]}>
            <Field
              label="National ID"
              icon="user_circle"
              keyboardType="number-pad"
              maxLength={10}
              value={draft.nid}
              onChangeText={nid => set({ nid })}
              style={styles.flex}
            />
            <DateField
              label="Date of birth"
              value={draft.birthDate}
              maximumDate={new Date()}
              onChange={birthDate => set({ birthDate })}
              style={styles.flex}
            />
          </View>
          <View style={[row, styles.pair]}>
            <Field
              label="Nationality"
              icon="globe"
              value={draft.nationality}
              onChangeText={nationality => set({ nationality })}
              style={styles.flex}
            />
            <View style={[styles.flex, styles.field]}>
              <TranslatedText style={[styles.label, align]}>Gender</TranslatedText>
              <View style={[row, styles.genders]}>
                {(['M', 'F'] as const).map(g => {
                  const on = draft.gender === g;
                  return (
                    <TouchableOpacity
                      key={g}
                      activeOpacity={0.85}
                      onPress={() => set({ gender: g })}
                      style={[styles.gender, on && styles.genderOn]}
                    >
                      <TranslatedText style={[styles.genderText, on && styles.genderTextOn]}>
                        {g === 'M' ? 'Male' : 'Female'}
                      </TranslatedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
          {saveButtons(valid, 'manual')}
        </View>
      </Card>
    );
  }

  // ---- Required: choose how to add the passport
  if (state === 'required') {
    return (
      <Card style={styles.card}>
        {header}
        {uploading ? (
          <View style={[row, styles.loading]}>
            <ActivityIndicator color={brandColors.brandBlue} />
            <TranslatedText style={styles.meta}>Reading the passport photo…</TranslatedText>
          </View>
        ) : (
          <View style={styles.actions}>
            <PrimaryAction label="Scan passport" onPress={onScan} />
            <PrimaryAction label="Upload a passport photo" onPress={upload} />
            <View style={styles.center}>
              <TextAction label="Manual entry" onPress={() => onOpenForm('manual')} />
            </View>
          </View>
        )}
      </Card>
    );
  }

  // ---- Complete / expiring
  const expiring = state === 'expiring';
  const details = (
    <>
      {header}
      <InfoGrid
        items={[
          { label: 'National ID', value: t.nid },
          { label: 'Date of birth', value: t.birthDate },
          { label: 'Gender', value: t.gender === 'F' ? 'Female' : 'Male' },
          { label: 'Nationality', value: t.nationality },
          { label: 'Passport number', value: t.passportNo },
          { label: 'Passport expiry', value: t.passportExpiry, warn: expiring },
        ]}
      />
    </>
  );

  if (expiring) {
    return (
      <Card style={styles.card}>
        {details}
        <InfoNote
          tone="warning"
          text={`The passport expires less than ${TRAVEL_TEST_DATA.passportMarginMonths} months after the return date (${returnDate}). Renew the passport or change the trip dates.`}
        />
        <TouchableOpacity activeOpacity={0.85} onPress={onScan} style={styles.outline}>
          <TranslatedText style={styles.outlineText}>Scan another passport</TranslatedText>
        </TouchableOpacity>
      </Card>
    );
  }

  // Complete: tap the card to fix the name / birth date.
  return (
    <TouchableOpacity activeOpacity={0.9} onPress={() => onOpenForm('edit')}>
      <Card style={[styles.card, styles.cardDone]}>{details}</Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center' },
  card: { marginTop: heightPercentage(1.5) },
  cardActive: { borderColor: brandColors.brandBlue, borderWidth: 1.5 },
  cardDone: { borderColor: '#BFE3D4' },
  head: { alignItems: 'center', gap: widthPercentage(3) },
  name: { color: brandColors.textPrimary, fontSize: widthPercentage(3.8), fontWeight: '700' },
  meta: { color: brandColors.textSecondary, fontSize: widthPercentage(3) },
  actions: { gap: heightPercentage(1), marginTop: heightPercentage(1.5) },
  loading: { alignItems: 'center', gap: widthPercentage(2), paddingVertical: heightPercentage(2) },
  form: { marginTop: heightPercentage(1.5) },
  pair: { gap: widthPercentage(2.5) },
  field: { marginBottom: heightPercentage(1.4) },
  label: { color: brandColors.textSecondary, fontSize: widthPercentage(3.2), marginBottom: heightPercentage(0.6) },
  genders: { gap: widthPercentage(2) },
  gender: {
    flex: 1,
    height: heightPercentage(6),
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderOn: { borderColor: brandColors.brandBlue, borderWidth: 1.5, backgroundColor: brandColors.surfaceTint },
  genderText: { color: brandColors.textSecondary, fontSize: widthPercentage(3.5) },
  genderTextOn: { color: brandColors.brandBlue, fontWeight: '700' },
  save: { marginTop: heightPercentage(0.5) },
  outline: {
    marginTop: heightPercentage(1.5),
    height: heightPercentage(6),
    borderRadius: widthPercentage(3.5),
    borderWidth: 1,
    borderColor: '#C9D3DD',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: { color: brandColors.navy, fontSize: widthPercentage(3.8), fontWeight: '700' },
});

export default PassportCard;
