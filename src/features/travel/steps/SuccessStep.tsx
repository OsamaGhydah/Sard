import React from 'react';
import { StyleSheet, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { openSnackBar } from '@/shared/utils/helpers';
import { TRAVEL_TEST_DATA } from '@/testData';
import {
  Card,
  PrimaryAction,
  StepScaffold,
  SummaryRow,
} from '@/features/travel/components/TravelForm';
import { formatAmount, labelOf, pricing } from '@/features/travel/hooks/useTravelJourney';
import type { TravelJourneyData } from '@/features/travel/types';

const SuccessStep = ({ data, onDone }: { data: TravelJourneyData; onDone: () => void }) => {
  const price = pricing(data);
  const method = TRAVEL_TEST_DATA.payment.methods.find(m => m.id === (data.paymentMethod ?? 'bankily'));
  return (
    <StepScaffold
      footer={
        <>
          <PrimaryAction
            label="Download the policy (PDF)"
            onPress={() => openSnackBar('The PDF will be available once the API is connected', true)}
          />
          <PrimaryAction variant="navy" label="Back to home" onPress={onDone} />
        </>
      }
    >
      <View style={styles.hero}>
        <View style={styles.circle}>
          <BrandIcon name="check_circle" size={widthPercentage(12)} color={brandColors.success} />
        </View>
        <TranslatedText style={styles.title}>Your travel insurance is ready</TranslatedText>
        <TranslatedText style={styles.sub}>
          The policy was sent by SMS to the policy holder. Have a safe trip!
        </TranslatedText>
      </View>
      <Card style={styles.card}>
        <SummaryRow label="Policy number" value={TRAVEL_TEST_DATA.policyNo} strong />
        <SummaryRow label="Quote" value={data.quote?.no ?? '-'} />
        <SummaryRow label="Destination" value={labelOf(TRAVEL_TEST_DATA.zones, data.zoneId)} />
        <SummaryRow label="Dates" value={`${data.departDate} – ${data.returnDate}`} />
        <SummaryRow label="Travellers" value={String(data.travellers.length)} />
        <SummaryRow
          label={`Paid with ${method?.label ?? ''}`}
          value={`${formatAmount(price?.total ?? 0)} ${TRAVEL_TEST_DATA.currency}`}
        />
      </Card>
    </StepScaffold>
  );
};

const styles = StyleSheet.create({
  hero: { alignItems: 'center', marginTop: heightPercentage(4) },
  circle: {
    width: widthPercentage(22),
    height: widthPercentage(22),
    borderRadius: widthPercentage(11),
    backgroundColor: '#E6F5EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: heightPercentage(2),
    color: brandColors.textPrimary,
    fontSize: widthPercentage(5.2),
    fontWeight: '700',
    textAlign: 'center',
  },
  sub: {
    marginTop: heightPercentage(1),
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3.6),
    textAlign: 'center',
  },
  card: { marginTop: heightPercentage(3) },
});

export default SuccessStep;
