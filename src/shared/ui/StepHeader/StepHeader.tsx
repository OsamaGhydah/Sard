import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { createStyles } from '@/shared/ui/StepHeader/StepHeader.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import CustomRowView from '@/shared/ui/CustomRowView/CustomRowView';
import useRTLDirection from '@/shared/hooks/useRTL';
import { StepHeaderProps } from './StepHeader.types';

const StepHeader = ({ step, totalSteps = 5, title = '', desc = '' }: StepHeaderProps) => {
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors, isRTL), [isRTL]);

  // Simple mode: title + description only (no step indicator / progress bar)
  if (step === undefined) {
    return (
      <View style={styles.container}>
        <TranslatedText style={styles.title}>{title}</TranslatedText>
        {!!desc && <TranslatedText style={styles.desc}>{desc}</TranslatedText>}
      </View>
    );
  }

  const progress = (step / totalSteps) * 100;

  return (
    <View style={styles.container}>
      <CustomRowView style={styles.topRow}>
        <View style={styles.circle}>
          <Text style={styles.stepText}>{step}</Text>
        </View>

        <View style={{ width: '100%' }}>
          <CustomRowView>
            <TranslatedText
              style={[
                styles.stepLabel,
                isRTL ? { alignSelf: 'flex-end' } : { alignSelf: 'flex-start' },
              ]}
            >
              Step
            </TranslatedText>
            <Text> </Text>
            <Text style={styles.stepLabel}>
              {step}/{totalSteps}
            </Text>
          </CustomRowView>
          <TranslatedText style={styles.title}>{title}</TranslatedText>
        </View>
      </CustomRowView>

      <CustomRowView style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </CustomRowView>

      {!!desc && (
        <View>
          <TranslatedText style={styles.desc}>{desc}</TranslatedText>
        </View>
      )}
    </View>
  );
};

export default StepHeader;
