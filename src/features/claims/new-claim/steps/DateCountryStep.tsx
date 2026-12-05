import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import Fonts from '@/shared/theme/typography';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { CLAIMS_TEST_DATA } from '@/testData';
import { BORDER, Card, Note, SectionTitle, useDir } from '@/features/claims/components/ClaimsUI';
import { formatDate, parseDate, shortDate } from '@/features/claims/utils/claimHelpers';
import { isInCover, NewClaimStepProps } from '../useNewClaim';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Step 2: incident date (cover period shaded) and country.
const DateCountryStep = ({ data, update }: NewClaimStepProps) => {
  const { row, align } = useDir();
  const { policy, countries } = CLAIMS_TEST_DATA;
  const coverFrom = parseDate(policy.coverFrom)!;
  const coverTo = parseDate(policy.coverTo)!;
  const selected = parseDate(data.incidentDate);

  const [month, setMonth] = useState(() => {
    const base = selected ?? coverFrom;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [query, setQuery] = useState('');

  // Grid: blanks before the 1st, then the days.
  const first = month.getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: first }, () => null),
    ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  const moveMonth = (by: number) => setMonth(m => new Date(m.getFullYear(), m.getMonth() + by, 1));
  const today = new Date();
  const dateError = !!data.incidentDate && !isInCover(data.incidentDate);

  // Policy destinations first, then the rest; search on name or code.
  const q = query.trim().toLowerCase();
  const list = [...countries]
    .sort((a, b) => Number(policy.countries.includes(b.code)) - Number(policy.countries.includes(a.code)))
    .filter(c => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))
    .slice(0, q ? 10 : 4);

  return (
    <>
      <Card>
        <SectionTitle
          title="Incident date"
          required
          subtitle={`Allowed days are within the policy cover period (${shortDate(policy.coverFrom)} – ${shortDate(policy.coverTo)})`}
        />

        <View style={[row, styles.monthRow]}>
          <TouchableOpacity onPress={() => moveMonth(-1)} hitSlop={10}>
            <BrandIcon name="chevron_left" size={widthPercentage(5)} color={brandColors.textPrimary} />
          </TouchableOpacity>
          <TranslatedText style={styles.month}>{`${MONTHS[month.getMonth()]} ${month.getFullYear()}`}</TranslatedText>
          <TouchableOpacity onPress={() => moveMonth(1)} hitSlop={10}>
            <BrandIcon name="chevron_right" size={widthPercentage(5)} color={brandColors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={row}>
          {WEEKDAYS.map(w => (
            <TranslatedText key={w} style={styles.weekday}>
              {w}
            </TranslatedText>
          ))}
        </View>
        {weeks.map((week, wi) => (
          <View key={wi} style={[row, styles.week]}>
            {week.map((d, di) => {
              if (!d) return <View key={di} style={styles.cell} />;
              const inCover = d >= coverFrom && d <= coverTo;
              const isSel = !!selected && d.getTime() === selected.getTime();
              const future = d > today;
              return (
                <TouchableOpacity
                  key={di}
                  disabled={future}
                  onPress={() => update({ incidentDate: formatDate(d) })}
                  style={[
                    styles.cell,
                    inCover && styles.cellCover,
                    isSel && (inCover ? styles.cellSel : styles.cellSelError),
                  ]}
                >
                  <TranslatedText
                    style={[
                      styles.day,
                      !inCover && styles.dayOut,
                      future && styles.dayFuture,
                      isSel && styles.daySel,
                    ]}
                  >
                    {String(d.getDate())}
                  </TranslatedText>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}

        <View style={[row, styles.legend]}>
          <View style={styles.legendSwatch} />
          <TranslatedText style={styles.legendText}>Within the cover period</TranslatedText>
        </View>

        {dateError && (
          <Note
            tone="error"
            text={`The incident date ${data.incidentDate} is outside the policy cover period. Choose a date within the shaded days.`}
            style={styles.note}
          />
        )}
      </Card>

      <Card style={styles.gap}>
        <SectionTitle title="Country" required subtitle="Destination countries of the policy first." />
        <View style={[row, styles.search]}>
          <BrandIcon name="search" size={widthPercentage(4.6)} color={brandColors.iconInactive} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search for a country"
            placeholderTextColor={brandColors.iconInactive}
            style={[styles.searchInput, align]}
          />
        </View>
        <View style={[row, styles.countries]}>
          {list.map(c => {
            const on = c.code === data.countryCode;
            return (
              <TouchableOpacity
                key={c.code}
                activeOpacity={0.85}
                onPress={() => update({ countryCode: c.code })}
                style={[row, styles.country, on && styles.countryOn]}
              >
                <View style={[styles.code, on && styles.codeOn]}>
                  <TranslatedText style={[styles.codeText, on && styles.codeTextOn]}>{c.code}</TranslatedText>
                </View>
                <TranslatedText style={[styles.countryName, on && styles.countryNameOn]} numberOfLines={1}>
                  {c.name}
                </TranslatedText>
              </TouchableOpacity>
            );
          })}
          {list.length === 0 && (
            <TranslatedText style={styles.noCountry}>No country found.</TranslatedText>
          )}
        </View>
      </Card>
    </>
  );
};

const CELL = `${100 / 7}%` as const;

const styles = StyleSheet.create({
  gap: { marginTop: heightPercentage(1.8) },
  note: { marginTop: heightPercentage(1.5) },
  monthRow: { alignItems: 'center', justifyContent: 'space-between', marginVertical: heightPercentage(1) },
  month: { color: brandColors.textPrimary, fontSize: widthPercentage(4.1), fontWeight: '700' },
  weekday: {
    width: CELL,
    textAlign: 'center',
    color: brandColors.textSecondary,
    fontSize: widthPercentage(2.9),
    marginBottom: heightPercentage(0.6),
  },
  week: { marginBottom: heightPercentage(0.6) },
  cell: {
    width: CELL,
    aspectRatio: 1.15,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: widthPercentage(2.2),
  },
  cellCover: { backgroundColor: '#E8F0F9' },
  cellSel: { backgroundColor: brandColors.brandBlue },
  cellSelError: { backgroundColor: brandColors.error },
  day: { color: brandColors.textPrimary, fontSize: widthPercentage(3.4), fontWeight: '700' },
  dayOut: { color: '#A9B5C2', fontWeight: '400' },
  dayFuture: { color: '#D5DCE4' },
  daySel: { color: '#FFFFFF', fontWeight: '700' },
  legend: { alignItems: 'center', gap: widthPercentage(2), marginTop: heightPercentage(0.6) },
  legendSwatch: { width: widthPercentage(3.4), height: widthPercentage(3.4), borderRadius: 3, backgroundColor: '#E8F0F9' },
  legendText: { color: brandColors.textSecondary, fontSize: widthPercentage(3) },
  search: {
    alignItems: 'center',
    gap: widthPercentage(2),
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    paddingHorizontal: widthPercentage(3.5),
    height: heightPercentage(5.8),
    backgroundColor: '#F7F9FB',
  },
  searchInput: { flex: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.7), fontFamily: Fonts.primary, paddingVertical: 0 },
  countries: { flexWrap: 'wrap', gap: widthPercentage(2.5), marginTop: heightPercentage(1.5) },
  country: {
    width: '48%',
    alignItems: 'center',
    gap: widthPercentage(2),
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    padding: widthPercentage(2.5),
    backgroundColor: '#FFFFFF',
  },
  countryOn: { borderColor: brandColors.brandBlue, backgroundColor: brandColors.surfaceTint },
  code: {
    backgroundColor: '#E8F0F9',
    borderRadius: widthPercentage(2),
    paddingHorizontal: widthPercentage(2.5),
    paddingVertical: 3,
  },
  codeOn: { backgroundColor: brandColors.brandBlue },
  codeText: { color: '#1F5C99', fontSize: widthPercentage(2.9), fontWeight: '700' },
  codeTextOn: { color: '#FFFFFF' },
  countryName: { flex: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.4) },
  countryNameOn: { color: brandColors.brandBlue, fontWeight: '700' },
  noCountry: { color: brandColors.textSecondary, fontSize: widthPercentage(3.2) },
});

export default DateCountryStep;
