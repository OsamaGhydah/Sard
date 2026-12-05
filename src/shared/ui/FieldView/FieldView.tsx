import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import CustomColumnView from '@/shared/ui/CustomColumnView/CustomColumnView';
import CustomTextInput from '@/shared/ui/CustomTextInput/CustomTextInput';
import { StyleSheet } from 'react-native';

const FieldView = ({
  label,
  value,
  multiline = false,
}: {
  label: string;
  value?: string;
  multiline?: boolean;
}) => {
  return (
    <CustomColumnView style={styles.wrapper}>
      <TranslatedText style={styles.label}>{label}</TranslatedText>

      <CustomTextInput
        editable={false}
        value={value || ''}
        multiline={multiline}
        inputContainerStyle={[
          styles.inputContainer,
          multiline && styles.multilineContainer,
        ]}
        style={[
          styles.inputText,
          multiline && styles.multilineText,
        ]}
        textAlignVertical={multiline ? 'top' : 'center'}
        placeholderTextColor="#94A3B8"
      />
    </CustomColumnView>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: 14 },
  label: {
    color: '#64748B',
    fontSize: 12,
    marginBottom: 6,
    fontWeight: '500',
  },
  inputContainer: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 44,
    justifyContent: 'center',
  },
  multilineContainer: {
    minHeight: 80,
    paddingVertical: 10,
  },
  inputText: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '600',
    includeFontPadding: false, // fixes clipping on Android
  },
  multilineText: {
    lineHeight: 20,
    flexShrink: 1,
    textAlignVertical: 'top', // ensures text starts at top
  },
});

export default FieldView;
