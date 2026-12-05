import React from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Colors } from '@/shared/theme/colors';

type FieldLabelProps = {
  label: string;
  style?: StyleProp<TextStyle>;
  AutoDirection?: boolean;
};

/**
 * Renders a field label, showing a trailing "*" in red when the label ends
 * with one (e.g. "Full Name EN *"). The asterisk is stripped before
 * translation so it never becomes part of the translation key.
 */
export const FieldLabel = ({ label, style, AutoDirection }: FieldLabelProps) => {
  const trimmed = label.trim();
  const isRequired = trimmed.endsWith('*');
  const text = isRequired ? trimmed.slice(0, -1).trim() : trimmed;

  return (
    <>
      <TranslatedText AutoDirection={AutoDirection} style={style}>
        {text}
      </TranslatedText>
      {isRequired && (
        <Text allowFontScaling={false} style={[style, { color: Colors.red }]}>
          {' *'}
        </Text>
      )}
    </>
  );
};
