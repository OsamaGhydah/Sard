import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import Fonts from '@/shared/theme/typography';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { CLAIMS_TEST_DATA } from '@/testData';
import { BORDER, Card, Note, SectionTitle, useDir } from '@/features/claims/components/ClaimsUI';
import { formatAmount } from '@/features/claims/utils/claimHelpers';
import { limitUse, NewClaimStepProps } from '../useNewClaim';

// Step 3: total amount (MRU, against the cover limit) + optional details.
const AmountStep = ({ data, update }: NewClaimStepProps) => {
  const { row, align } = useDir();
  const use = limitUse(data);
  const value = data.amount ? formatAmount(Number(data.amount)) : '';

  return (
    <>
      <Card>
        <SectionTitle title="Total amount" required subtitle="In MRU, as on the invoices" />
        <View style={[row, styles.amountBox, use?.over && styles.amountBoxError]}>
          <TextInput
            value={value}
            onChangeText={t => update({ amount: t.replace(/\D/g, '').slice(0, 9) })}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor="#C9D3DD"
            style={styles.amountInput}
          />
          <TranslatedText style={styles.currency}>{CLAIMS_TEST_DATA.currency}</TranslatedText>
        </View>

        {use && (
          <>
            <View style={styles.bar}>
              <View
                style={[
                  styles.barFill,
                  { width: `${use.percent}%` },
                  use.over && { backgroundColor: brandColors.error },
                ]}
              />
            </View>
            <View style={[row, styles.barLabels]}>
              <TranslatedText style={styles.barText}>
                {`${use.percent}% of the cover limit (${formatAmount(use.limitEur)} €)`}
              </TranslatedText>
              <TranslatedText style={[styles.barText, styles.left]}>
                {`Left ${formatAmount(use.leftEur)} €`}
              </TranslatedText>
            </View>
          </>
        )}
        {use?.over && (
          <Note
            tone="error"
            text="The amount is above the cover limit. Check the invoices or contact us."
            style={styles.note}
          />
        )}
      </Card>

      <Card style={styles.gap}>
        <SectionTitle title="Additional details" subtitle="Optional, they help speed up the review." />
        <TranslatedText style={[styles.label, align]}>Reference number (optional)</TranslatedText>
        <View style={[row, styles.input]}>
          <TextInput
            value={data.reference}
            onChangeText={reference => update({ reference })}
            autoCapitalize="characters"
            placeholder="Hospital or invoice reference"
            placeholderTextColor={brandColors.iconInactive}
            style={[styles.inputText, align]}
          />
          <BrandIcon name="file_text" size={widthPercentage(4.6)} color={brandColors.iconInactive} />
        </View>

        <TranslatedText style={[styles.label, align, styles.labelGap]}>Notes (optional)</TranslatedText>
        <TextInput
          value={data.notes}
          onChangeText={notes => update({ notes })}
          multiline
          maxLength={500}
          placeholder="What happened, where you were treated…"
          placeholderTextColor={brandColors.iconInactive}
          style={[styles.textArea, align]}
        />
      </Card>
    </>
  );
};

const styles = StyleSheet.create({
  gap: { marginTop: heightPercentage(1.8) },
  note: { marginTop: heightPercentage(1.2) },
  amountBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: widthPercentage(2),
    borderWidth: 1.5,
    borderColor: brandColors.brandBlue,
    borderRadius: widthPercentage(4),
    backgroundColor: '#F7FAFE',
    height: heightPercentage(11),
  },
  amountBoxError: { borderColor: brandColors.error, backgroundColor: '#FFF8F7' },
  amountInput: {
    minWidth: widthPercentage(20),
    color: brandColors.textPrimary,
    fontSize: widthPercentage(9),
    fontWeight: '700',
    fontFamily: Fonts.primary,
    textAlign: 'center',
    paddingVertical: 0,
  },
  currency: { color: brandColors.textSecondary, fontSize: widthPercentage(4.2) },
  bar: { height: 6, borderRadius: 3, backgroundColor: '#E3E8EE', marginTop: heightPercentage(1.5), overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3, backgroundColor: brandColors.headerNavy },
  barLabels: { justifyContent: 'space-between', marginTop: heightPercentage(0.6) },
  barText: { color: brandColors.textSecondary, fontSize: widthPercentage(2.9) },
  left: { color: brandColors.successDark, fontWeight: '700' },
  label: { color: brandColors.textPrimary, fontSize: widthPercentage(3.3), marginBottom: heightPercentage(0.6) },
  labelGap: { marginTop: heightPercentage(1.6) },
  input: {
    alignItems: 'center',
    gap: widthPercentage(2),
    height: heightPercentage(6.2),
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    paddingHorizontal: widthPercentage(3.5),
  },
  inputText: { flex: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.8), fontFamily: Fonts.primary, paddingVertical: 0 },
  textArea: {
    minHeight: heightPercentage(12),
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    padding: widthPercentage(3.5),
    color: brandColors.textPrimary,
    fontSize: widthPercentage(3.6),
    fontFamily: Fonts.primary,
    textAlignVertical: 'top',
  },
});

export default AmountStep;
