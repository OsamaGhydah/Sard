import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DatePicker from 'react-native-date-picker';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { AppDispatch, RootState as SystemReducerStatesType } from '@/shared/store/root';
import { brandColors } from '@/shared/theme/brandTokens';
import { mainpadding } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { getUserOptionValue, openSnackBar } from '@/shared/utils/helpers';
import { Routes } from '@/shared/navigation/routes';
import {
  getSOA,
  getSOACurrencies,
  IGetSOAPayload,
} from '@/features/policies/store/SOAActions';

const enum StatementTypeEnum {
  FullBalance = 1,
  OutstandingBalance = 2,
}

const STATEMENT_TYPES = [
  { id: StatementTypeEnum.FullBalance, label: 'Full balance', hint: 'Every transaction in the period' },
  { id: StatementTypeEnum.OutstandingBalance, label: 'Outstanding balance', hint: 'Only what is still due' },
];

const RANGES = [3, 6, 12];
const BORDER = '#E3E8EE';

const monthsAgo = (months: number) => {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return d;
};
const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
const display = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

// Statement of account filter: period, currency, statement type.
// Same request as before (getSOA), new look.
const SOAForm = () => {
  const navigation: any = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const isRTL = useRTLDirection();
  const { bottom } = useSafeAreaInsets();
  const row = { flexDirection: isRTL ? 'row-reverse' : 'row' } as const;
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;

  const currencyList = useSelector((s: SystemReducerStatesType) => s.SOA.availableCurrencies);
  const availableCurrencies: { label: string; value: string }[] = useMemo(
    () => currencyList ?? [],
    [currencyList],
  );
  const loading = useSelector((s: SystemReducerStatesType) => s.SOA.isLoading);
  const userOptions = useSelector((s: SystemReducerStatesType) => s.UserAccount.userOptions);
  const customerId = getUserOptionValue(userOptions, 'CustomerId');

  useEffect(() => {
    if (!availableCurrencies.length) dispatch(getSOACurrencies());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [fromDate, setFromDate] = useState(() => monthsAgo(3));
  const [toDate, setToDate] = useState(() => new Date());
  const [range, setRange] = useState<number | null>(3);
  const [picker, setPicker] = useState<'from' | 'to' | null>(null);
  const [currency, setCurrency] = useState('JOD');
  const [statementType, setStatementType] = useState(StatementTypeEnum.FullBalance);

  // Keep the selected currency valid once the list arrives.
  const currencies = useMemo(
    () => (availableCurrencies.length ? availableCurrencies : [{ label: currency, value: currency }]),
    [availableCurrencies, currency],
  );
  useEffect(() => {
    if (availableCurrencies.length && !availableCurrencies.some(c => c.value === currency)) {
      setCurrency(availableCurrencies[0].value);
    }
  }, [availableCurrencies, currency]);

  const datesInvalid = fromDate > toDate;

  const pickRange = (months: number) => {
    setRange(months);
    setFromDate(monthsAgo(months));
    setToDate(new Date());
  };

  const onSubmit = async () => {
    if (!customerId) {
      openSnackBar('No Customer ID ', false, false);
      return;
    }
    if (datesInvalid) return;
    const payload: IGetSOAPayload = {
      branches: '',
      companyId: 1,
      currency,
      customerId,
      fromDate: fromDate.toISOString(),
      toDate: toDate.toISOString(),
      isPosted: 2,
      statementType,
    };
    const isSuccess = await dispatch(getSOA(payload));
    if (isSuccess) navigation.navigate(Routes.SOASummary, payload);
    else openSnackBar('Somthing went wrong', false, true);
  };

  const dateBox = (which: 'from' | 'to', value: Date) => (
    <View style={styles.flex}>
      <TranslatedText style={[styles.label, align]}>{which === 'from' ? 'Start date' : 'End date'}</TranslatedText>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setPicker(which)}
        style={[row, styles.input, datesInvalid && which === 'to' && styles.inputError]}
      >
        <TranslatedText style={[styles.inputText, align]}>{display(value)}</TranslatedText>
        <BrandIcon name="calendar" size={widthPercentage(4.6)} color={brandColors.brandBlue} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TranslatedText style={[styles.intro, align]}>
          Choose the period and the currency of your statement.
        </TranslatedText>

        {/* Period */}
        <View style={styles.card}>
          <TranslatedText style={[styles.cardTitle, align]}>Period</TranslatedText>
          <View style={[row, styles.chips]}>
            {RANGES.map(m => {
              const on = range === m;
              return (
                <TouchableOpacity
                  key={m}
                  onPress={() => pickRange(m)}
                  style={[styles.chip, on && styles.chipOn]}
                  activeOpacity={0.85}
                >
                  <TranslatedText style={[styles.chipText, on && styles.chipTextOn]}>
                    {m === 12 ? 'Last year' : `Last ${m} months`}
                  </TranslatedText>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={[row, styles.pair]}>
            {dateBox('from', fromDate)}
            {dateBox('to', toDate)}
          </View>
          {datesInvalid && (
            <View style={[row, styles.error]}>
              <BrandIcon name="alert_circle" size={widthPercentage(4)} color={brandColors.error} />
              <TranslatedText style={[styles.errorText, align]}>
                The end date must be after the start date.
              </TranslatedText>
            </View>
          )}
        </View>

        {/* Currency */}
        <View style={styles.card}>
          <TranslatedText style={[styles.cardTitle, align]}>Currency</TranslatedText>
          <View style={[row, styles.chips]}>
            {currencies.map(c => {
              const on = c.value === currency;
              return (
                <TouchableOpacity
                  key={c.value}
                  onPress={() => setCurrency(c.value)}
                  style={[styles.chip, on && styles.chipOn]}
                  activeOpacity={0.85}
                >
                  <TranslatedText style={[styles.chipText, on && styles.chipTextOn]}>{c.label}</TranslatedText>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Statement type */}
        <View style={styles.card}>
          <TranslatedText style={[styles.cardTitle, align]}>Statement type</TranslatedText>
          {STATEMENT_TYPES.map(t => {
            const on = t.id === statementType;
            return (
              <TouchableOpacity
                key={t.id}
                activeOpacity={0.85}
                onPress={() => setStatementType(t.id)}
                style={[row, styles.option, on && styles.optionOn]}
              >
                <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
                <View style={styles.flex}>
                  <TranslatedText style={[styles.optionLabel, align]}>{t.label}</TranslatedText>
                  <TranslatedText style={[styles.optionHint, align]}>{t.hint}</TranslatedText>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: heightPercentage(1.5) + bottom }]}>
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={datesInvalid || loading}
          onPress={onSubmit}
          style={[styles.submit, (datesInvalid || loading) && styles.submitDisabled]}
        >
          <TranslatedText style={styles.submitText}>Get statement</TranslatedText>
        </TouchableOpacity>
      </View>

      <DatePicker
        modal
        mode="date"
        open={picker !== null}
        date={picker === 'to' ? toDate : fromDate}
        maximumDate={new Date()}
        onConfirm={d => {
          if (picker === 'from') setFromDate(d);
          else setToDate(d);
          setRange(null);
          setPicker(null);
        }}
        onCancel={() => setPicker(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: mainpadding, paddingTop: heightPercentage(2), paddingBottom: heightPercentage(4) },
  intro: { color: brandColors.textSecondary, fontSize: widthPercentage(3.4), marginBottom: heightPercentage(0.5) },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: widthPercentage(4),
    borderWidth: 1,
    borderColor: BORDER,
    padding: widthPercentage(4),
    marginTop: heightPercentage(1.5),
  },
  cardTitle: {
    color: brandColors.textPrimary,
    fontSize: widthPercentage(4),
    fontWeight: '700',
    marginBottom: heightPercentage(1.2),
  },
  chips: { flexWrap: 'wrap', gap: widthPercentage(2) },
  chip: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(5),
    paddingHorizontal: widthPercentage(3.5),
    paddingVertical: heightPercentage(0.8),
    backgroundColor: '#FFFFFF',
  },
  chipOn: { borderColor: brandColors.brandBlue, backgroundColor: brandColors.surfaceTint },
  chipText: { color: brandColors.textSecondary, fontSize: widthPercentage(3.3) },
  chipTextOn: { color: brandColors.brandBlue, fontWeight: '700' },
  pair: { gap: widthPercentage(2.5), marginTop: heightPercentage(1.5) },
  label: { color: brandColors.textPrimary, fontSize: widthPercentage(3.3), marginBottom: heightPercentage(0.6) },
  input: {
    alignItems: 'center',
    gap: widthPercentage(2),
    height: heightPercentage(6.2),
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    paddingHorizontal: widthPercentage(3.5),
    backgroundColor: '#FFFFFF',
  },
  inputError: { borderColor: brandColors.error, backgroundColor: '#FFF8F7' },
  inputText: { flex: 1, color: brandColors.textPrimary, fontSize: widthPercentage(3.8) },
  error: { alignItems: 'center', gap: widthPercentage(1.5), marginTop: heightPercentage(1) },
  errorText: { flex: 1, color: brandColors.error, fontSize: widthPercentage(3.1) },
  option: {
    alignItems: 'center',
    gap: widthPercentage(3),
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    padding: widthPercentage(3.5),
    marginBottom: heightPercentage(1),
  },
  optionOn: { borderColor: brandColors.brandBlue, backgroundColor: brandColors.surfaceTint },
  optionLabel: { color: brandColors.textPrimary, fontSize: widthPercentage(3.7), fontWeight: '700' },
  optionHint: { color: brandColors.textSecondary, fontSize: widthPercentage(3), marginTop: 2 },
  radio: {
    width: widthPercentage(5),
    height: widthPercentage(5),
    borderRadius: widthPercentage(2.5),
    borderWidth: 2,
    borderColor: '#C9D3DD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: brandColors.brandBlue },
  radioDot: {
    width: widthPercentage(2.4),
    height: widthPercentage(2.4),
    borderRadius: widthPercentage(1.2),
    backgroundColor: brandColors.brandBlue,
  },
  footer: {
    paddingHorizontal: mainpadding,
    paddingTop: heightPercentage(1.2),
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  submit: {
    height: heightPercentage(6.6),
    borderRadius: widthPercentage(3.5),
    backgroundColor: brandColors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitDisabled: { opacity: 0.45 },
  submitText: { color: '#FFFFFF', fontSize: widthPercentage(4.2), fontWeight: '700' },
});

export default SOAForm;
