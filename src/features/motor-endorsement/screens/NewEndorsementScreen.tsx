// New endorsement request: type → changes → review → submitted.
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import JourneyHeader from '@/shared/ui/JourneyHeader';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { Navigators, Routes } from '@/shared/navigation/routes';
import { ActionButton, Section, StepScaffold, TrText, useIssuanceStyles } from '@/features/motor-issuance';
import { REQUEST_STEPS, useEndorsementRequest } from '../hooks/useEndorsementRequest';
import TypeStep from '../steps/TypeStep';
import ChangesStep from '../steps/ChangesStep';
import ReviewStep from '../steps/ReviewStep';
import EndorsementTimeline from '../components/EndorsementTimeline';
import { TYPE_META } from '../data/labels';
import { Endorsement, EndorsementType } from '../types';

type Props = NativeStackScreenProps<any>;

const Submitted = ({ e, onTrack, onPolicies }: { e: Endorsement; onTrack: () => void; onPolicies: () => void }) => {
  const { Colors, styles, row, align } = useIssuanceStyles();
  return (
    <StepScaffold>
      <View style={styles.successIconOuter}>
        <View style={styles.successIconInner}>
          <BrandIcon name="check" size={28} color={Colors.white} />
        </View>
      </View>
      <TranslatedText style={styles.centerTitle}>Endorsement request sent</TranslatedText>
      <TrText style={[styles.centerSub, { marginBottom: 16 }]} params={{ type: TYPE_META[e.type].label }}>
        {'{type} · underwriting will review your request and recalculate the premium.'}
      </TrText>
      <Section>
        <View style={[row, { justifyContent: 'space-between', marginBottom: 12 }]}>
          <TranslatedText style={[styles.gridLabel, align]}>Request number</TranslatedText>
          <Text style={styles.gridValue}>{e.number}</Text>
        </View>
        <EndorsementTimeline e={e} />
      </Section>
      <ActionButton name="Track the request" onPress={onTrack} style={{ marginBottom: 10 }} />
      <TouchableOpacity style={[styles.secondaryBtn, { flex: 0 }]} onPress={onPolicies}>
        <TranslatedText style={styles.secondaryBtnText}>Back to my policies</TranslatedText>
      </TouchableOpacity>
    </StepScaffold>
  );
};

export default function NewEndorsementScreen({ navigation, route }: Props) {
  const params = (route.params ?? {}) as { type?: EndorsementType; policyNumber?: string };
  const req = useEndorsementRequest(params.type, params.policyNumber);
  const [submitted, setSubmitted] = useState<Endorsement>();
  const done = req.screen === 'submitted';

  const exit = () => navigation.goBack();
  const onBack = () => {
    if (done || !req.back()) exit();
  };

  const render = () => {
    switch (req.screen) {
      case 'type':
        return <TypeStep req={req} />;
      case 'changes':
        return <ChangesStep req={req} />;
      case 'review':
        return (
          <ReviewStep
            req={req}
            onSubmitted={e => {
              setSubmitted(e);
              req.setScreen('submitted');
            }}
          />
        );
      case 'submitted':
        return (
          <Submitted
            e={submitted!}
            onTrack={() => navigation.replace(Routes.MotorEndorsementDetails, { number: submitted!.number })}
            onPolicies={() => navigation.replace(Navigators.PoliciesStackNavigator)}
          />
        );
    }
  };

  return (
    <CustomLayout
      background="tinted"
      statusBarStyle="light-content"
      onBack={onBack}
      screenStyle={styles.safeArea}
      screenContentStyle={styles.content}
      Header={
        <JourneyHeader
          title="Endorsement request"
          subtitle={done ? 'Request sent' : undefined}
          icon="endorsement"
          steps={REQUEST_STEPS}
          currentStep={req.stepIndex}
          onBack={done ? undefined : onBack}
        />
      }
    >
      <View style={styles.page}>{render()}</View>
    </CustomLayout>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: brandColors.headerNavy },
  content: { backgroundColor: brandColors.background },
  page: { flex: 1, backgroundColor: brandColors.background },
});
