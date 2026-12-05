import React from 'react';
import { StyleSheet, View } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { TRAVEL_TEST_DATA } from '@/testData';
import {
  Counter,
  DateField,
  InfoNote,
  PrimaryAction,
  RadioRow,
  SectionTitle,
  StepIntro,
  StepScaffold,
  useRow,
} from '@/features/travel/components/TravelForm';
import type { TravelStepProps } from '@/features/travel/hooks/useTravelJourney';
import { parseDate } from '@/features/travel/utils/travelDates';
import { TotalBar } from '@/features/travel/components/TravelWidgets';
import { useTripDetailsStep } from './useTripDetailsStep';
import PlanTypeGrid from './components/PlanTypeGrid';
import HolderSection from './components/HolderSection';
import TravellerCard from './components/TravellerCard';

// Step 1: who travels, where and when, the policy holder (OTP) and each
// traveller (NID lookup). Footer: estimated price + next.
const TripDetailsStep = (props: TravelStepProps) => {
  const { data, update, onNext } = props;
  const logic = useTripDetailsStep(props);
  const row = useRow();
  const { planType } = logic;
  const singleTraveller = planType.maxTravellers === 1;

  const footer = (
    <>
      {logic.price !== null && <TotalBar label="Estimated price" amount={logic.price} />}
      <PrimaryAction
        variant="navy"
        label={logic.blocker ?? 'Continue · Coverage'}
        disabled={!!logic.blocker}
        onPress={onNext}
      />
    </>
  );

  return (
    <StepScaffold footer={footer}>
      <StepIntro title="Where is your next" accent="trip?" subtitle="Get a price in less than a minute" />

      {/* Who */}
      <SectionTitle
        title="Who is travelling?"
        subtitle="Choose the plan that fits the number of travellers and the purpose of the trip"
      />
      <PlanTypeGrid value={data.planType} onChange={logic.selectPlanType} />

      {/* Where and when */}
      <SectionTitle title="Destination and trip dates" />
      {TRAVEL_TEST_DATA.zones.map(z => (
        <RadioRow
          key={z.id}
          label={z.label}
          hint={z.hint}
          selected={data.zoneId === z.id}
          disabled={!logic.isZoneAllowed(z.id)}
          onPress={() => update({ zoneId: z.id })}
        />
      ))}
      <View style={[row, styles.dates]}>
        <DateField
          label="Departure"
          value={data.departDate}
          minimumDate={new Date()}
          onChange={departDate => update({ departDate })}
          style={styles.flex}
        />
        <DateField
          label="Return"
          value={data.returnDate}
          minimumDate={parseDate(data.departDate) ?? new Date()}
          error={logic.datesInvalid}
          onChange={returnDate => update({ returnDate })}
          style={styles.flex}
        />
      </View>
      {logic.datesInvalid ? (
        <InfoNote tone="error" text="The return date is before the departure date" style={styles.tight} />
      ) : logic.days ? (
        <InfoNote icon="calendar" text={`Trip duration: ${logic.days} days`} style={styles.tight} />
      ) : null}

      {/* Policy holder */}
      <HolderSection logic={logic} holderTravels={data.holderTravels} />

      {/* Travellers */}
      <SectionTitle
        title="Travellers"
        subtitle={
          singleTraveller
            ? 'One traveller in this plan'
            : 'Enter each traveller\'s national ID and we will fetch their details'
        }
        aside={
          singleTraveller ? undefined : (
            <Counter
              value={data.travellers.length}
              onMinus={logic.removeTraveller}
              onPlus={logic.addTraveller}
              canMinus={logic.canRemove}
              canPlus={logic.canAdd}
            />
          )
        }
      />
      {data.travellers.map((t, i) => (
        <TravellerCard key={t.key} index={i} traveller={t} logic={logic} />
      ))}
    </StepScaffold>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  dates: { gap: widthPercentage(2.5), marginTop: heightPercentage(1) },
  tight: { marginTop: 0 },
});

export default TripDetailsStep;
