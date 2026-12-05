// components/PolicyTypeSelector.tsx

import SelectableCard from '@/shared/ui/SelectableCard/SelectableCard';
import React from 'react';
import { View } from 'react-native';

interface PolicyTypeSelectorProps {
  item: any;
  value: string;
  error: string;
  touched: boolean;
  setFieldValue: (fieldName: string, value: any) => void;
  fieldName: string;
  cultureId: number;
  refSetter: any;
  inputRefs?: React.MutableRefObject<{ [key: string]: any }>;
  event: any;
  key: any;
  fieldKeyboardType: any;
  formKey: any;
  Attributes: any;
  setFieldTouched: any;
}

const PolicyTypeSelector = ({
  value,
  item,
  setFieldValue,
  fieldName,
  formKey,
  Attributes,
}: PolicyTypeSelectorProps) => {
  const locked = !!item?.disabled;
  return (
    <View>
      <SelectableCard
        title="Myself"
        desc="Suitable for single individuals looking to ensure themselves"
        selected={value === 'myself'}
        disabled={locked && value !== 'myself'}
        onPress={() => {
          if (locked && value !== 'myself') return;
          setFieldValue(fieldName, 'myself');
        }}
      />
      <SelectableCard
        title="Myself and Family"
        desc="Suitable for married individuals looking to ensure themselves and their family members"
        selected={value === 'myself_and_family'}
        disabled={locked && value !== 'myself_and_family'}
        onPress={() => {
          if (locked && value !== 'myself_and_family') return;
          setFieldValue(fieldName, 'myself_and_family');
        }}
      />
    </View>
  );
};

export default PolicyTypeSelector;
