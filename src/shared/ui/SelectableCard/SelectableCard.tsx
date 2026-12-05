import React, { useMemo } from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { createStyles } from '@/shared/ui/SelectableCard/SelectableCard.styles';
import { Colors } from '@/shared/theme/colors';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import CustomRowView from '@/shared/ui/CustomRowView/CustomRowView';

interface SelectableCardProps {
  title: string;
  desc: string;
  selected: Boolean;
  onPress: () => void;
  disabled?: boolean;
}

const SelectableCard = (props: SelectableCardProps) => {
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  return (
    <TouchableOpacity
      style={[
        styles.card,
        props.selected && styles.selectedCard,
        props.disabled && { opacity: 0.55 },
      ]}
      onPress={props.onPress}
      activeOpacity={0.8}
      disabled={!!props.disabled}
    >
      <CustomRowView style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          <TranslatedText
            style={[styles.title, props.selected && styles.selectedTitle]}
          >
            {props.title}
          </TranslatedText>
          <TranslatedText style={styles.desc}>{props.desc}</TranslatedText>
        </View>

        <View style={[styles.radio, props.selected && styles.radioSelected]}>
          {props.selected && <Text style={styles.check}>✓</Text>}
        </View>
      </CustomRowView>
    </TouchableOpacity>
  );
};

export default SelectableCard;
