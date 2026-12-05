import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import JourneyHeader from '@/shared/ui/JourneyHeader';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { Navigators, Routes } from '@/shared/navigation/routes';
import { CLAIMS_TEST_DATA } from '@/testData';
import { Button, Footer, ProgressStrip, useDir } from '@/features/claims/components/ClaimsUI';
import { submitClaim } from '@/features/claims/api/claimsMock.api';
import { money } from '@/features/claims/utils/claimHelpers';
import {
  CLAIM_STEP,
  CLAIM_STEPS,
  completion,
  coverOfData,
  isInCover,
  stepValid,
  useNewClaim,
} from '@/features/claims/new-claim/useNewClaim';
import CoverStep from '@/features/claims/new-claim/steps/CoverStep';
import DateCountryStep from '@/features/claims/new-claim/steps/DateCountryStep';
import AmountStep from '@/features/claims/new-claim/steps/AmountStep';
import DocumentsStep from '@/features/claims/new-claim/steps/DocumentsStep';
import ReviewStep from '@/features/claims/new-claim/steps/ReviewStep';
import SuccessView from '@/features/claims/new-claim/steps/SuccessView';

// New claim: 4 steps + review + success. The header counter / bars and the
// rendered step both read `step`, so they move together.
export default function NewClaimScreen({ navigation }: any) {
  const { row } = useDir();
  const { step, setStep, data, update, submitted, setSubmitted } = useNewClaim();
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  const toClaims = () =>
    navigation.canGoBack() ? navigation.goBack() : navigation.navigate(Navigators.TrackClaimsStackNavigator);

  const onBack = () => {
    if (step === CLAIM_STEP.success || step === CLAIM_STEP.cover) toClaims();
    else setStep(step - 1);
  };

  const submit = async () => {
    setSending(true);
    const claim = await submitClaim(data);
    setSending(false);
    setSubmitted(claim);
    setStep(CLAIM_STEP.success);
  };

  // ---- Footer: summary strip + buttons
  const cover = coverOfData(data);
  const traveller = CLAIMS_TEST_DATA.policy.travellers.find(t => t.id === data.travellerId);
  const doneFiles = data.attachments.filter(a => a.progress === 100).length;
  const stripText =
    step === CLAIM_STEP.cover
      ? [cover?.label, traveller?.fullName].filter(Boolean).join(' · ') || 'Choose a coverage'
      : step === CLAIM_STEP.date
      ? data.incidentDate && !isInCover(data.incidentDate)
        ? 'Invalid date'
        : [data.incidentDate, CLAIMS_TEST_DATA.countries.find(c => c.code === data.countryCode)?.name]
            .filter(Boolean)
            .join(' · ') || 'Choose the date and the country'
      : step === CLAIM_STEP.amount
      ? Number(data.amount) > 0
        ? money(Number(data.amount))
        : 'Enter the amount'
      : doneFiles
      ? `${doneFiles} documents`
      : 'No attachments';

  const valid = stepValid(step, data);
  const nextLabel = step === CLAIM_STEP.docs ? 'Review' : 'Next';

  const footer =
    step === CLAIM_STEP.success ? (
      <Footer withInset>
        <Button
          label="Track the claim"
          onPress={() =>
            submitted &&
            navigation.navigate(Navigators.TrackClaimsStackNavigator, {
              screen: Routes.ClaimDetails,
              params: { claimNo: submitted.claimNo },
            })
          }
        />
        <Button label="Back to claims" variant="outline" onPress={toClaims} />
      </Footer>
    ) : step === CLAIM_STEP.review ? (
      <Footer withInset>
        <Button label="Submit the claim" onPress={submit} disabled={!valid} loading={sending} />
      </Footer>
    ) : (
      <Footer withInset>
        <ProgressStrip text={stripText} percent={completion(data)} />
        <View style={[row, styles.buttons]}>
          <Button
            label={nextLabel}
            onPress={() => setStep(step + 1)}
            disabled={!valid}
            style={styles.flex}
          />
          {step > CLAIM_STEP.cover && (
            <Button label="Previous" variant="outline" onPress={() => setStep(step - 1)} style={styles.prev} />
          )}
        </View>
      </Footer>
    );

  const renderStep = () => {
    const props = { data, update };
    switch (step) {
      case CLAIM_STEP.cover:
        return <CoverStep {...props} />;
      case CLAIM_STEP.date:
        return <DateCountryStep {...props} />;
      case CLAIM_STEP.amount:
        return <AmountStep {...props} />;
      case CLAIM_STEP.docs:
        return <DocumentsStep {...props} />;
      case CLAIM_STEP.review:
        return <ReviewStep {...props} goTo={setStep} />;
      default:
        return submitted ? <SuccessView claim={submitted} /> : null;
    }
  };

  const title =
    step === CLAIM_STEP.review ? 'Review the claim' : step === CLAIM_STEP.success ? '' : 'New claim';

  return (
    <CustomLayout
      background="tinted"
      statusBarStyle="light-content"
      onBack={onBack}
      screenStyle={styles.safeArea}
      screenContentStyle={styles.page}
      Header={
        <JourneyHeader
          title={title}
          icon="file_text"
          steps={[...CLAIM_STEPS]}
          currentStep={step === CLAIM_STEP.success ? 0 : step}
          subtitle={step === CLAIM_STEP.review ? `Step ${CLAIM_STEPS.length} of ${CLAIM_STEPS.length} · Review` : undefined}
          onBack={onBack}
        />
      }
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {renderStep()}
      </ScrollView>
      {footer}
    </CustomLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { backgroundColor: brandColors.headerNavy },
  page: { backgroundColor: brandColors.background },
  content: { paddingHorizontal: mainpadding, paddingTop: heightPercentage(2), paddingBottom: heightPercentage(3) },
  buttons: { gap: widthPercentage(2.5) },
  prev: { minWidth: widthPercentage(26) },
});
