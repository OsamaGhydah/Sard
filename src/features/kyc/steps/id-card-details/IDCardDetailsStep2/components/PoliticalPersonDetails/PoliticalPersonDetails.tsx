import React, { useEffect } from 'react';
import { TextInput, View } from 'react-native';
import { useFormikContext } from 'formik';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Colors } from '@/shared/theme/colors';
import {
  borderRadius,
  globalPlaceholderColor,
  insideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';

interface Props {
  value: string;
  fieldName: string;
  setFieldValue: (field: string, value: any) => void;
  label: string;
}

// Extra disclosure input, rendered only when POLITICAL_PERSON is "yes".
export default function PoliticalPersonDetails({
  value,
  fieldName,
  setFieldValue,
  label,
}: Props) {
  const { values } = useFormikContext<any>();
  const isVisible = values?.POLITICAL_PERSON === 'yes';

  useEffect(() => {
    if (!isVisible && value) setFieldValue(fieldName, '');
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <View style={{ width: '100%' }}>
      <TranslatedText
        style={{
          fontSize: textSize,
          color: Colors.black,
          marginBottom: insideMargin,
        }}
      >
        {label}
      </TranslatedText>
      <TextInput
        value={value}
        onChangeText={text => setFieldValue(fieldName, text)}
        placeholder={label}
        placeholderTextColor={globalPlaceholderColor}
        style={{
          height: heightPercentage(6),
          borderRadius: borderRadius * 0.7,
          borderWidth: widthPercentage(0.18) + heightPercentage(0.18),
          borderColor: Colors.gray,
          backgroundColor: '#F9FAFB',
          paddingHorizontal: widthPercentage(4),
          fontSize: textSize,
          color: Colors.black,
        }}
      />
    </View>
  );
}
