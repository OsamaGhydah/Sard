import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { openSnackBar } from '@/shared/utils/helpers';
import { TRAVEL_TEST_DATA } from '@/testData';
import {
  Card,
  InfoNote,
  PrimaryAction,
  StepScaffold,
  SummaryRow,
  TextAction,
  useRow,
} from '@/features/travel/components/TravelForm';
import { InfoGrid } from '@/features/travel/components/TravelWidgets';
import { createQuote } from '@/features/travel/api/travelMock.api';
import {
  formatAmount,
  labelOf,
  pricing,
  STEP,
  TravelStepProps,
} from '@/features/travel/hooks/useTravelJourney';
import { isPast } from '@/features/travel/utils/travelDates';

const shortName = (name?: string) => (name ?? '').split(' ').slice(0, 2).join(' ');

// Step 4: quote and review. Creates the quote number on first visit.
// States (design): valid · terms accepted · expired (refresh the price).
const ReviewStep = ({ data, update, onNext, goTo }: TravelStepProps) => {
  const row = useRow();
  const isRTL = useRTLDirection();
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  const price = pricing(data);
  const cur = TRAVEL_TEST_DATA.currency;
  const money = (n: number) => `${formatAmount(n)} ${cur}`;
  const [refreshing, setRefreshing] = useState(false);
  const expired = isPast(data.quote?.validUntil);

  const newQuote = async () => {
    setRefreshing(true);
    update({ quote: await createQuote(), acceptTerms: false });
    setRefreshing(false);
  };

  useEffect(() => {
    if (!data.quote) newQuote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Add-ons on one row: "Additional covers (A, B)".
  const addons = TRAVEL_TEST_DATA.addons.filter(a => data.addons.includes(a.id));
  const addonsLabel = `Additional covers (${addons.map(a => a.label).join(', ')})`;

  // TODO: real PDF from the API. For now: confirmation toast only.
  const downloadPdf = () =>
    openSnackBar(`Quote ${data.quote?.no ?? ''}.pdf downloaded`, true);

  return (
    <StepScaffold
      footer={
        expired ? (
          <PrimaryAction variant="navy" label="Refresh the price" loading={refreshing} onPress={newQuote} />
        ) : (
          <PrimaryAction
            variant="navy"
            label={data.acceptTerms ? 'Continue to payment' : 'Accept the terms to continue'}
            disabled={!data.acceptTerms || !data.quote}
            onPress={onNext}
          />
        )
      }
    >
      {/* Quote card */}
      <View style={styles.quote}>
        {!data.quote || refreshing ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            <View style={[row, styles.quoteTop]}>
              <View style={styles.flex}>
                <TranslatedText style={[styles.quoteLabel, align]}>Quote number</TranslatedText>
                <TranslatedText style={[styles.quoteNo, align]}>{data.quote.no}</TranslatedText>
              </View>
              <View style={[styles.validity, expired && styles.validityExpired]}>
                <TranslatedText style={[styles.validityText, expired && styles.validityTextExpired]}>
                  {expired ? 'Expired' : `Valid until ${data.quote.validUntil}`}
                </TranslatedText>
              </View>
            </View>
            <TranslatedText style={[styles.quoteLabel, align, styles.totalLabel]}>Total amount</TranslatedText>
            <TranslatedText style={[styles.quoteTotal, align]}>{price ? money(price.total) : '-'}</TranslatedText>
          </>
        )}
      </View>

      {expired && (
        <InfoNote
          tone="error"
          icon="clock"
          text="This quote has expired. Refresh the price to complete the purchase with the same details and passports."
        />
      )}

      {/* Trip */}
      <Card style={styles.card}>
        <SummaryRow label="Plan" value={labelOf(TRAVEL_TEST_DATA.planTypes, data.planType)} />
        <SummaryRow label="Destination" value={labelOf(TRAVEL_TEST_DATA.zones, data.zoneId)} />
        <SummaryRow label="Dates" value={`${data.departDate} – ${data.returnDate}`} />
        <SummaryRow label="Duration" value={`${price?.days ?? '-'} days`} />
        <SummaryRow label="Travellers" value={data.travellers.map(t => shortName(t.fullName)).join(', ')} />
      </Card>

      {/* Price breakdown */}
      {price && (
        <Card style={styles.card}>
          <SummaryRow label="Basic coverage" value={money(price.base)} />
          {addons.length > 0 && <SummaryRow label={addonsLabel} value={money(price.addons)} />}
          <SummaryRow label="Fees and taxes" value={money(price.fees)} />
        </Card>
      )}

      {/* Travellers */}
      <View style={[row, styles.travellersHead]}>
        <TranslatedText style={styles.travellersTitle}>Travellers</TranslatedText>
        <TextAction label="Edit" onPress={() => goTo(STEP.passports)} />
      </View>
      {data.travellers.map(t => (
        <Card key={t.key} style={styles.traveller}>
          <TranslatedText style={[styles.name, align]}>{t.fullName}</TranslatedText>
          <InfoGrid
            items={[
              { label: 'National ID', value: t.nid },
              { label: 'Date of birth', value: t.birthDate },
              { label: 'Gender', value: t.gender === 'F' ? 'Female' : 'Male' },
              { label: 'Nationality', value: t.nationality },
              { label: 'Passport number', value: t.passportNo },
              { label: 'Passport expiry', value: t.passportExpiry },
            ]}
          />
        </Card>
      ))}

      <TouchableOpacity style={[row, styles.pdf]} activeOpacity={0.85} onPress={downloadPdf}>
        <BrandIcon name="download" size={widthPercentage(5)} color={brandColors.brandBlue} />
        <TranslatedText style={styles.pdfText}>Download the quote (PDF)</TranslatedText>
      </TouchableOpacity>

      {!expired && (
        <TouchableOpacity
          style={[row, styles.terms]}
          onPress={() => update({ acceptTerms: !data.acceptTerms })}
          activeOpacity={0.8}
        >
          <View style={[styles.box, data.acceptTerms && styles.boxOn]}>
            {data.acceptTerms && <BrandIcon name="check" size={widthPercentage(3.5)} color="#FFFFFF" />}
          </View>
          {/* Nested texts flow inline, the terms part in blue. */}
          <Text style={[styles.termsText, align]}>
            <TranslatedText style={styles.termsText}>I confirm the information is correct and accept </TranslatedText>
            <TranslatedText style={[styles.termsText, styles.termsLink]}>
              the general terms of travel insurance
            </TranslatedText>
            <TranslatedText style={styles.termsText}> and the privacy policy.</TranslatedText>
          </Text>
        </TouchableOpacity>
      )}
    </StepScaffold>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  quote: {
    marginTop: heightPercentage(2.5),
    backgroundColor: brandColors.navy,
    borderRadius: widthPercentage(4),
    padding: widthPercentage(4.5),
    minHeight: heightPercentage(14),
    justifyContent: 'center',
  },
  quoteTop: { alignItems: 'flex-start', gap: widthPercentage(2) },
  quoteLabel: { color: 'rgba(255,255,255,0.7)', fontSize: widthPercentage(3.1) },
  quoteNo: {
    color: '#FFFFFF',
    fontSize: widthPercentage(5.2),
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  totalLabel: { marginTop: heightPercentage(1.8) },
  quoteTotal: { color: '#FFFFFF', fontSize: widthPercentage(7), fontWeight: '700' },
  validity: {
    backgroundColor: '#FFFFFF',
    borderRadius: widthPercentage(3),
    paddingHorizontal: widthPercentage(2.5),
    paddingVertical: heightPercentage(0.4),
  },
  validityExpired: { backgroundColor: brandColors.error },
  validityText: { color: brandColors.navy, fontSize: widthPercentage(2.8), fontWeight: '700' },
  validityTextExpired: { color: '#FFFFFF' },
  card: { marginTop: heightPercentage(1.5) },
  travellersHead: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: heightPercentage(2.5),
    marginBottom: heightPercentage(1),
  },
  travellersTitle: { color: brandColors.textSecondary, fontSize: widthPercentage(3.4) },
  traveller: { marginBottom: heightPercentage(1.2) },
  name: { color: brandColors.textPrimary, fontSize: widthPercentage(4), fontWeight: '700' },
  pdf: {
    marginTop: heightPercentage(1),
    alignItems: 'center',
    justifyContent: 'center',
    gap: widthPercentage(2),
    height: heightPercentage(6.2),
    borderRadius: widthPercentage(3.5),
    borderWidth: 1,
    borderColor: '#C9D3DD',
    backgroundColor: '#FFFFFF',
  },
  pdfText: { color: brandColors.navy, fontSize: widthPercentage(3.7), fontWeight: '700' },
  terms: { alignItems: 'flex-start', gap: widthPercentage(3), marginTop: heightPercentage(2.2) },
  box: {
    width: widthPercentage(5.5),
    height: widthPercentage(5.5),
    borderRadius: widthPercentage(1.5),
    borderWidth: 1.5,
    borderColor: brandColors.iconInactive,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: brandColors.brandBlue, borderColor: brandColors.brandBlue },
  termsText: {
    flex: 1,
    color: brandColors.textPrimary,
    fontSize: widthPercentage(3.3),
    lineHeight: widthPercentage(5),
  },
  termsLink: { color: brandColors.brandBlue },
});

export default ReviewStep;
