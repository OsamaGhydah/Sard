import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { createStepStyles } from './RegisterStepper.styles';

type Props = {
  title: string;
  // Part of the title shown in the accent colour.
  highlight?: string;
  subtitle?: string;
};

const StepTitle = ({ title, highlight, subtitle }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStepStyles(Colors), [Colors]);
  const align = isRTL ? styles.textRTL : styles.textLTR;

  return (
    <View style={styles.titleSection}>
      <Text style={[styles.title, align]}>
        <TranslatedText style={[styles.title, align]}>{title}</TranslatedText>
        {!!highlight && (
          <>
            {' '}
            <TranslatedText style={[styles.title, styles.highlight, align]}>
              {highlight}
            </TranslatedText>
          </>
        )}
      </Text>
      {!!subtitle && (
        <TranslatedText style={[styles.subtitle, align]}>{subtitle}</TranslatedText>
      )}
    </View>
  );
};

export default StepTitle;
