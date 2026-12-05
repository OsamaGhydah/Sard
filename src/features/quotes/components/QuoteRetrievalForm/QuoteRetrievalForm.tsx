import React, { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TextInputProps, TouchableOpacity, View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import Fonts from '@/shared/theme/typography';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { getUserOptionValue, openSnackBar } from '@/shared/utils/helpers';
import { Routes } from '@/shared/navigation/routes';
import { Loader } from '@/shared/ui';
import { InvokeDataSource } from '@/shared/store/actions/IntegrationActions';
import { DataSourcesIds } from '@/shared/config/env';
import { devLog } from '@/shared/utils/logger';

const BORDER = '#E3E8EE';

const Field = ({
  label,
  icon,
  disabled,
  ...input
}: TextInputProps & { label: string; icon: BrandIconName; disabled?: boolean }) => {
  const isRTL = useRTLDirection();
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  return (
    <View style={styles.field}>
      <TranslatedText style={[styles.label, align]}>{label}</TranslatedText>
      <View style={[styles.input, isRTL ? styles.rowRtl : styles.rowLtr, disabled && styles.inputDisabled]}>
        <BrandIcon name={icon} size={widthPercentage(4.8)} color={brandColors.iconInactive} />
        <TextInput
          {...input}
          editable={!disabled}
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={brandColors.iconInactive}
          style={[styles.inputText, align]}
        />
      </View>
    </View>
  );
};

// Quote retrieval (new style): find saved quotes by NID / Iqama number or
// by quote number. One of the two is enough.
const QuoteRetrievalForm = () => {
  const navigation: NavigationProp<any> = useNavigation();
  const isRTL = useRTLDirection();
  const row = isRTL ? styles.rowRtl : styles.rowLtr;
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;

  const isGuestUser = useSelector((s: SystemReducerStatesType) => s.Auth.UserInfo?.isGuestUser);
  const userOptions = useSelector((s: SystemReducerStatesType) => s.UserAccount.userOptions);
  // A logged-in user's NID is known: prefill and lock it.
  const knownNid: string = !isGuestUser ? getUserOptionValue(userOptions, 'nationalId') || '' : '';

  const [nationalId, setNationalId] = useState(knownNid);
  const [quoteNumber, setQuoteNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const valid = !!nationalId.trim() || !!quoteNumber.trim();

  const onRetrieve = async () => {
    if (!valid || loading) return;
    try {
      setLoading(true);
      const res: any = await InvokeDataSource(DataSourcesIds.GetQuotationBy, {
        NationalId: nationalId.trim(),
        QuotationSegmentCode: quoteNumber.trim(),
      });
      const quotes = res?.QuotationsList;
      if (quotes?.length) {
        navigation.navigate(Routes.RetrievedQuotes, { quotes });
      } else {
        openSnackBar('No quotation data found', false, false);
      }
    } catch (error) {
      devLog('Error during quotation retrieval:', error);
      openSnackBar('An error occurred while retrieving quotation', false, false);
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
          <BrandIcon name="file_text" size={widthPercentage(5)} color={brandColors.brandBlue} />
          <TranslatedText style={[styles.noteText, align]}>
            Pick up a quote where you left it. Enter your NID / Iqama number or your quote number.
          </TranslatedText>
        </View>

        <Field
          label="NID / Iqama number"
          icon="user_circle"
          placeholder="Enter your NID / Iqama number"
          value={nationalId}
          onChangeText={setNationalId}
          disabled={!!knownNid}
        />

        <View style={[row, styles.orRow]}>
          <View style={styles.line} />
          <TranslatedText style={styles.orText}>or</TranslatedText>
          <View style={styles.line} />
        </View>

        <Field
          label="Quote number"
          icon="file"
          placeholder="Enter your quote number"
          value={quoteNumber}
          onChangeText={setQuoteNumber}
          returnKeyType="search"
          onSubmitEditing={onRetrieve}
        />

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!valid || loading}
          onPress={onRetrieve}
          style={[styles.save, (!valid || loading) && styles.saveDisabled]}
        >
          <TranslatedText style={styles.saveText}>Retrieve</TranslatedText>
        </TouchableOpacity>
      </ScrollView>
      <Loader opacity={0.2} loading={loading} />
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
  field: { marginBottom: heightPercentage(1.2) },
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
  inputDisabled: { backgroundColor: brandColors.background },
  inputText: {
    flex: 1,
    color: brandColors.textPrimary,
    fontSize: widthPercentage(4),
    fontFamily: Fonts.primary,
    paddingVertical: 0,
  },
  orRow: { alignItems: 'center', gap: widthPercentage(3), marginVertical: heightPercentage(1.2) },
  line: { flex: 1, height: 1, backgroundColor: BORDER },
  orText: { color: brandColors.iconInactive, fontSize: widthPercentage(3.2) },
  save: {
    marginTop: heightPercentage(3),
    height: heightPercentage(6.6),
    borderRadius: widthPercentage(3.5),
    backgroundColor: brandColors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveDisabled: { opacity: 0.45 },
  saveText: { color: '#FFFFFF', fontSize: widthPercentage(4.2), fontWeight: '700' },
});

export default QuoteRetrievalForm;
