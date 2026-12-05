import React, { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TextInputProps, TouchableOpacity, View } from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import Fonts from '@/shared/theme/typography';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { openSnackBar } from '@/shared/utils/helpers';
import { devLog } from '@/shared/utils/logger';
import { Loader } from '@/shared/ui';
import { feedbackSubmit } from '@/features/contact-us/api/email.api';
import {
  RATE_OPTIONS,
  SATISFIED_OPTIONS,
  supportEmails,
  TEMPLATE_ID,
} from '@/features/contact-us/components/Feedback/Feedback.Constants';
import { FeedbackFormValues } from '@/features/contact-us/components/Feedback/Feedback.types';

const BORDER = '#E3E8EE';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL: FeedbackFormValues = {
  name: '',
  email: '',
  mobile: '',
  rate: 'Excellent',
  satisfied: 'Yes',
  suggestion: '',
};

const Field = ({
  label,
  icon,
  error,
  multiline,
  ...input
}: TextInputProps & { label: string; icon?: BrandIconName; error?: string }) => {
  const isRTL = useRTLDirection();
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  return (
    <View style={styles.field}>
      <TranslatedText style={[styles.label, align]}>{label}</TranslatedText>
      <View
        style={[
          styles.input,
          isRTL ? styles.rowRtl : styles.rowLtr,
          multiline && styles.inputMulti,
          !!error && styles.inputError,
        ]}
      >
        {icon && <BrandIcon name={icon} size={widthPercentage(4.8)} color={brandColors.iconInactive} />}
        <TextInput
          {...input}
          multiline={multiline}
          placeholderTextColor={brandColors.iconInactive}
          style={[styles.inputText, align, multiline && styles.inputTextMulti]}
        />
      </View>
      {!!error && <TranslatedText style={[styles.error, align]}>{error}</TranslatedText>}
    </View>
  );
};

const Choice = ({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
}) => {
  const isRTL = useRTLDirection();
  return (
    <View style={styles.field}>
      <TranslatedText style={[styles.label, { textAlign: isRTL ? 'right' : 'left' }]}>{label}</TranslatedText>
      <View style={[styles.chips, isRTL ? styles.rowRtl : styles.rowLtr]}>
        {options.map(o => {
          const on = o === value;
          return (
            <TouchableOpacity
              key={o}
              activeOpacity={0.8}
              onPress={() => onChange(o)}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
            >
              <TranslatedText style={[styles.chipText, on && styles.chipTextOn]}>{o}</TranslatedText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

// Contact us (new style): sends the message to supportEmails through the
// Notification/Send email template.
const Feedback = () => {
  const isRTL = useRTLDirection();
  const row = isRTL ? styles.rowRtl : styles.rowLtr;
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;

  const [values, setValues] = useState<FeedbackFormValues>(INITIAL);
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (k: keyof FeedbackFormValues) => (v: string) => setValues(p => ({ ...p, [k]: v }));

  const errors = {
    name: values.name.trim().length < 2 ? 'Name is required' : undefined,
    email: !EMAIL_RE.test(values.email.trim()) ? 'Enter a valid email' : undefined,
    mobile: values.mobile.trim().length < 6 ? 'Mobile is required' : undefined,
    suggestion: !values.suggestion.trim() ? 'Write your message' : undefined,
  };
  const valid = !Object.values(errors).some(Boolean);
  // Errors show only after the first submit attempt.
  const show = (e?: string) => (touched ? e : undefined);

  const onSubmit = async () => {
    setTouched(true);
    if (!valid || loading) return;
    try {
      setLoading(true);
      await feedbackSubmit(
        {
          ...values,
          name: values.name.trim(),
          email: values.email.trim(),
          mobile: values.mobile.trim(),
          suggestion: values.suggestion.trim(),
        },
        supportEmails,
        TEMPLATE_ID,
      );
      openSnackBar('Thank you, your message was sent', true, true);
      setValues(INITIAL);
      setTouched(false);
    } catch (err) {
      devLog(err, 'Err in contact us submit');
      openSnackBar('Something went wrong, please try again', false, true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.flex}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[row, styles.note]}>
          <BrandIcon name="headset" size={widthPercentage(5)} color={brandColors.brandBlue} />
          <TranslatedText style={[styles.noteText, align]}>
            Tell us what you think or ask us anything. Our team will get back to you by email.
          </TranslatedText>
        </View>

        <Field label="Name" icon="person" value={values.name} onChangeText={set('name')} error={show(errors.name)} />
        <Field
          label="Email"
          icon="mail"
          value={values.email}
          onChangeText={set('email')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          error={show(errors.email)}
        />
        <Field
          label="Mobile"
          icon="phone"
          value={values.mobile}
          onChangeText={set('mobile')}
          keyboardType="phone-pad"
          error={show(errors.mobile)}
        />

        <Choice label="How do you rate our app?" options={RATE_OPTIONS} value={values.rate} onChange={set('rate')} />
        <Choice
          label="Are you satisfied with our services?"
          options={SATISFIED_OPTIONS}
          value={values.satisfied}
          onChange={set('satisfied')}
        />

        <Field
          label="Your message"
          placeholder="Suggestions to improve our services or app"
          value={values.suggestion}
          onChangeText={set('suggestion')}
          multiline
          error={show(errors.suggestion)}
        />

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={loading}
          onPress={onSubmit}
          style={[styles.save, (loading || (touched && !valid)) && styles.saveDisabled]}
        >
          <TranslatedText style={styles.saveText}>Send message</TranslatedText>
        </TouchableOpacity>
      </ScrollView>
      <Loader loading={loading} opacity={0.2} />
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  rowRtl: { flexDirection: 'row-reverse' },
  rowLtr: { flexDirection: 'row' },
  // Room at the bottom for the floating tab bar.
  content: { paddingHorizontal: mainpadding, paddingTop: heightPercentage(2.5), paddingBottom: heightPercentage(14) },
  note: {
    gap: widthPercentage(2.5),
    alignItems: 'center',
    backgroundColor: '#F2F7FC',
    borderWidth: 1,
    borderColor: '#DCE8F4',
    borderRadius: widthPercentage(3.5),
    padding: widthPercentage(3.5),
    marginBottom: heightPercentage(2.2),
  },
  noteText: { flex: 1, color: brandColors.textSecondary, fontSize: widthPercentage(3.2), lineHeight: widthPercentage(4.9) },
  field: { marginBottom: heightPercentage(1.8) },
  label: { color: brandColors.textPrimary, fontSize: widthPercentage(3.5), marginBottom: heightPercentage(0.8) },
  input: {
    alignItems: 'center',
    gap: widthPercentage(2.5),
    height: heightPercentage(6.4),
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    paddingHorizontal: widthPercentage(4),
    backgroundColor: '#FFFFFF',
  },
  inputMulti: { height: heightPercentage(15), alignItems: 'flex-start', paddingVertical: heightPercentage(1.4) },
  inputError: { borderColor: brandColors.error, backgroundColor: '#FFF8F7' },
  inputText: {
    flex: 1,
    color: brandColors.textPrimary,
    fontSize: widthPercentage(4),
    fontFamily: Fonts.primary,
    paddingVertical: 0,
  },
  inputTextMulti: { height: '100%', textAlignVertical: 'top' },
  error: { color: brandColors.error, fontSize: widthPercentage(3.1), marginTop: heightPercentage(0.6) },
  chips: { flexWrap: 'wrap', gap: widthPercentage(2) },
  chip: {
    paddingHorizontal: widthPercentage(4),
    paddingVertical: heightPercentage(1.1),
    borderRadius: widthPercentage(6),
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: '#FFFFFF',
  },
  chipOn: { backgroundColor: brandColors.surfaceTint, borderColor: brandColors.brandBlue },
  chipText: { color: brandColors.textSecondary, fontSize: widthPercentage(3.4) },
  chipTextOn: { color: brandColors.brandBlue, fontWeight: '700' },
  save: {
    marginTop: heightPercentage(1.5),
    height: heightPercentage(6.6),
    borderRadius: widthPercentage(3.5),
    backgroundColor: brandColors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveDisabled: { opacity: 0.45 },
  saveText: { color: '#FFFFFF', fontSize: widthPercentage(4.2), fontWeight: '700' },
});

export default Feedback;
