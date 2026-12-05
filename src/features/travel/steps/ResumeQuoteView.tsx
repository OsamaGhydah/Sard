import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { TRAVEL_TEST_DATA } from '@/testData';
import {
  Badge,
  BORDER,
  Field,
  InfoNote,
  PrimaryAction,
  SectionTitle,
  StepIntro,
  StepScaffold,
  useRow,
} from '@/features/travel/components/TravelForm';
import { formatAmount } from '@/features/travel/hooks/useTravelJourney';
import { isPast } from '@/features/travel/utils/travelDates';
import type { SavedTravelQuote } from '@/features/travel/types';

// "Resume a quote": search by number or pick a recent one, then jump to the
// review step with its data. Open NewTravel with { resume: true }.
const ResumeQuoteView = ({ onResume }: { onResume: (q: SavedTravelQuote) => void }) => {
  const row = useRow();
  const isRTL = useRTLDirection();
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  const q = query.trim().toUpperCase();
  const list = TRAVEL_TEST_DATA.savedQuotes.filter(s => !q || s.quote.no.includes(q));
  const picked = list.find(s => s.quote.no === selected) ?? (list.length === 1 ? list[0] : undefined);

  return (
    <StepScaffold
      footer={
        <PrimaryAction
          variant="navy"
          label="Continue the quote"
          disabled={!picked}
          onPress={() => picked && onResume(picked)}
        />
      }
    >
      <StepIntro title="Pick up where you" accent="left off." />
      <Field
        label="Quote number"
        placeholder="TRV-Q-26-04815"
        autoCapitalize="characters"
        icon="search"
        value={query}
        onChangeText={setQuery}
        style={styles.search}
      />

      <SectionTitle title="Recent quotes" />
      {list.length === 0 && <InfoNote tone="warning" text="No quote found with this number." />}
      {list.map(s => {
        const expired = isPast(s.quote.validUntil);
        const on = picked?.quote.no === s.quote.no;
        return (
          <TouchableOpacity
            key={s.quote.no}
            activeOpacity={0.85}
            onPress={() => setSelected(s.quote.no)}
            style={[row, styles.item, on && styles.itemOn]}
          >
            <View style={styles.flex}>
              <TranslatedText style={[styles.no, align]}>{s.quote.no}</TranslatedText>
              <TranslatedText style={[styles.muted, align]}>{s.label}</TranslatedText>
            </View>
            <View style={styles.end}>
              <TranslatedText style={styles.total}>
                {`${formatAmount(s.total)} ${TRAVEL_TEST_DATA.currency}`}
              </TranslatedText>
              <Badge text={expired ? 'Expired' : 'Valid'} tone={expired ? 'error' : 'success'} />
            </View>
          </TouchableOpacity>
        );
      })}
    </StepScaffold>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  search: { marginTop: heightPercentage(1.5) },
  item: {
    alignItems: 'center',
    gap: widthPercentage(3),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    padding: widthPercentage(3.5),
    marginBottom: heightPercentage(1),
  },
  itemOn: { borderColor: brandColors.brandBlue, backgroundColor: brandColors.surfaceTint },
  no: { color: brandColors.textPrimary, fontSize: widthPercentage(3.8), fontWeight: '700' },
  muted: { color: brandColors.textSecondary, fontSize: widthPercentage(3) },
  end: { alignItems: 'flex-end', gap: heightPercentage(0.5) },
  total: { color: brandColors.navy, fontSize: widthPercentage(3.6), fontWeight: '700' },
});

export default ResumeQuoteView;
