import React, { useMemo } from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { createStyles } from '@/shared/ui/OTPRadioButton/OTPRadioButton.styles';
import { Colors } from '@/shared/theme/colors';
import PhoneIcon from '@/assets/SVGs/PhoneIcon';
import { widthPercentage } from '@/shared/utils/dimensions';
import EmailIcon from '@/assets/SVGs/EmailIcon';
import useRTLDirection from '@/shared/hooks/useRTL';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';

interface OTPRadioButtonProps {
  otpMethod: 'mobile' | 'email';
  title: string;
  desc: string;
  disabledMsg?: string;
  selected: Boolean;
  onPress: () => void;
  disabled?: boolean;
}

const OTPRadioButton = (props: OTPRadioButtonProps) => {
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors, isRTL), [Colors]);
  return (
    <TouchableOpacity
      style={[
        styles.card,
        props.selected && styles.selectedCard,
        props.disabled && styles.disabledCard,
      ]}
      onPress={props.onPress}
      activeOpacity={0.8}
      disabled={props?.disabled}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: props.selected ? '#1CB3F7' : '#e3ecee' },
        ]}
      >
        {props.otpMethod === 'mobile' ? (
          <PhoneIcon
            size={widthPercentage(5.5)}
            color={props.selected ? '#FFFFFF' : '#1CB3F7'}
          />
        ) : (
          <EmailIcon
            size={widthPercentage(5.5)}
            color={props.selected ? '#FFFFFF' : '#1CB3F7'}
          />
        )}
      </View>
      <View style={{ flex: 1 }}>
        <TranslatedText
          style={[styles.title, props.selected && styles.selectedTitle]}
        >
          {props.title}
        </TranslatedText>
        <TranslatedText style={styles.desc}>{props.desc}</TranslatedText>
        {props?.disabled && (
          <TranslatedText style={styles.disabledMsg}>
            {props.disabledMsg}
          </TranslatedText>
        )}
      </View>

      <View style={[styles.radio, props.selected && styles.radioSelected]}>
        {props.selected && <Text style={styles.check}>✓</Text>}
      </View>
    </TouchableOpacity>
  );
};

export default OTPRadioButton;
