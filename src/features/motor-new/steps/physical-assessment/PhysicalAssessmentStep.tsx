import React, { useEffect, useMemo } from 'react';
import { View, Linking } from 'react-native';

import { CustomColumnView, PrimaryButton } from '@/shared/ui';
import { Colors } from '@/shared/theme/colors';
import { createStyles } from '@/features/motor-new/steps/physical-assessment/PhysicalAssessmentStep.styles';

import { BaseStepProps } from '@/features/motor-new/types';
import useRTLDirection from '@/shared/hooks/useRTL';

import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { iconSize } from '@/shared/theme/globalStyles';
import VideoIcon from '@/assets/SVGs/VideoIcon';

interface StepProps extends BaseStepProps {
  backFunc: () => void;
  continueFunc?: () => void;
  setStepDesciption?: (text: string) => void;
  setIsLoading: (isLoading: boolean) => void;
}

export default function PhysicalAssessmentStep(props: StepProps) {
  const layoutDirection = useRTLDirection();

  useEffect(() => {
    props.setStepDesciption?.('');
  }, []);

  const styles = useMemo(
    () => createStyles(Colors, layoutDirection),
    [layoutDirection],
  );

  return (
    <CustomColumnView style={styles.rootColumn}>
      {/* Inspection Card */}

      <View style={styles.inspectionCard}>
        <TranslatedText style={styles.inspectionTitle}>
          Vehicle Inspection Required
        </TranslatedText>

        <View>
          <View style={[styles.iconBox]}>
            <VideoIcon size={iconSize * 2} color={Colors.white} />
          </View>
        </View>

        <TranslatedText style={styles.inspectionDescription}>
          Complete a quick 360° video inspection to proceed
        </TranslatedText>
      </View>

      {/* Steps */}

      <View style={styles.stepsCard}>
        <TranslatedText style={styles.stepsTitle}>
          What Happens Next
        </TranslatedText>

        {/* Step 1 */}

        <View style={styles.stepRow}>
          <View style={styles.stepNumberCircle}>
            <TranslatedText style={styles.stepNumber}>1</TranslatedText>
          </View>

          <View style={styles.stepContent}>
            <TranslatedText style={styles.stepTitle}>
              Open Link
            </TranslatedText>

            <TranslatedText style={styles.stepText}>
              You'll be redirected to our secure inspection platform where you
              can record a 360° video of your vehicle.
            </TranslatedText>
          </View>
        </View>

        {/* Step 2 */}

        <View style={styles.stepRow}>
          <View style={styles.stepNumberCircle}>
            <TranslatedText style={styles.stepNumber}>2</TranslatedText>
          </View>

          <View style={styles.stepContent}>
            <TranslatedText style={styles.stepTitle}>
              Record 360° Video
            </TranslatedText>

            <TranslatedText style={styles.stepText}>
              Walk around your vehicle capturing all angles. Ensure good
              lighting and record the front, back, and sides.
            </TranslatedText>
          </View>
        </View>

        {/* Step 3 */}

        <View style={styles.stepRow}>
          <View style={styles.stepNumberCircle}>
            <TranslatedText style={styles.stepNumber}>3</TranslatedText>
          </View>

          <View style={styles.stepContent}>
            <TranslatedText style={styles.stepTitle}>
              Submit & Wait
            </TranslatedText>

            <TranslatedText style={styles.stepText}>
              The inspection usually takes 3-5 minutes. We'll notify you once
              the assessment is complete.
            </TranslatedText>
          </View>
        </View>
      </View>

      {/* Footer */}

      <View style={styles.footer}>
        <PrimaryButton
          name={'Continue to Physical Inspection'}
          style={styles.continueButton}
          onPress={() => {
            const aiUrl = props.additionalDetails?.aiUrl;
            if (aiUrl) {
              Linking.openURL(aiUrl);
            }
            props.continueFunc?.();
          }}
        />

        <PrimaryButton
          name="Back"
          textStyle={{ color: 'black' }}
          style={styles.backButton}
          onPress={props.backFunc}
        />
      </View>
    </CustomColumnView>
  );
}