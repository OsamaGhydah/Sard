import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Fonts from '@/shared/theme/typography';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { FieldLabel } from '@/shared/forms/DynamicFormBuilder/fields/FieldLabel';
import { CustomRowView } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.styles';
import { globalIconColor } from '@/shared/theme/globalStyles';
import useRTLDirection from '@/shared/hooks/useRTL';
import { getCountriesForPhoneNumber } from '@/shared/api/apiInvokerController';
import { PhoneChangeResult } from '@/shared/forms/components/PhoneInputWithFlags/PhoneInputWithFlags.types';
import {
  Country,
  PhoneInputWithFlags,
} from '@/shared/forms/components/PhoneInputWithFlags';

interface TextInputFieldProps {
  item: any;
  value: any;
  error: string;
  touched: boolean;
  setFieldValue: (field: string, value: any) => void;
  fieldName: string;
  cultureId: number;
  refSetter: any;
  inputRefs?: React.MutableRefObject<{ [key: string]: any }>;
  event: any;
  fieldState: any;
  setPhoneLength: any;
  key: any;
  Attributes: any;
  formKey: any;
  setFieldTouched?: any;
}

const PhoneNumberField = ({
  item,
  value,
  error,
  touched,
  setFieldValue,
  fieldName,
  inputRefs: _inputRefs,
  formKey: _formKey,
  setPhoneLength,
  key,
  Attributes,
  cultureId,
  setFieldTouched,
  fieldState,
}: TextInputFieldProps) => {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const isRTL = useRTLDirection();
  const localStyles = useMemo(
    () =>
      StyleSheet.create({
        phoneContainer: { width: '100%' },
        rtlAlign: { alignSelf: 'flex-end' },
        ltrAlign: { alignSelf: 'flex-start' },
      }),
    [],
  );

  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(false);
  const hydratedFromRef = useRef<string | null>(null);

  const defaultCountry = (item?.defaultCountryCode ||
    item?.defaultValue?.code ||
    'JO') as string;

  const phoneInputValue = useMemo(() => {
    if (!value) return undefined;
    if (typeof value === 'string') return value;
    const dial = value?.dial_code || value?.key;
    const v = value?.value ?? '';
    const phoneValue = value?.phoneValue;
    if (phoneValue && typeof phoneValue === 'string') {
      const digits = phoneValue.replace(/[^\d]/g, '');
      const dialStr = dial ? String(dial) : '';
      const dialDigits = dialStr ? dialStr.replace(/[^\d]/g, '') : '';

      // phoneValue in this project is typically stored as: dialDigits + phoneDigits (no "+")
      // so we should NOT prefix dial again.
      if (dialDigits && digits.startsWith(dialDigits)) {
        return `+${digits}`;
      }

      if (dialStr) {
        return `${dialStr}${digits}`;
      }

      return digits.startsWith('+') ? digits : `+${digits}`;
    }
    if (dial && typeof v === 'string') return `${String(dial)}${v}`;
    return undefined;
  }, [value]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const res: any = await getCountriesForPhoneNumber();
        if (!mounted) return;
        const mapped: Country[] = (res ?? [])
          .filter((e: any) => e?.code !== 'IL')
          .map((e: any) => ({
            name: e?.name,
            code: e?.code,
            dial_code: e?.dial_code,
            number_of_digits: e?.number_of_digits,
          }));
        setCountries(mapped);
      } catch {
        if (mounted) setCountries([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    // Initialize phone length early (prevents Yup showing "0 digits")
    const fromValue = value?.number_of_digits;
    if (fromValue != null && String(fromValue).trim() !== '') {
      const n = Number(fromValue);
      if (!Number.isNaN(n) && n > 0) setPhoneLength(n);
      return;
    }

    const c = countries?.find(
      x =>
        String(x?.code ?? '').toUpperCase() ===
        String(defaultCountry ?? '').toUpperCase(),
    );
    const n = Number(c?.number_of_digits);
    if (!Number.isNaN(n) && n > 0) setPhoneLength(n);
  }, [countries, defaultCountry, setPhoneLength, value?.number_of_digits]);

  const onPhoneChange = (data: PhoneChangeResult, markTouched = true) => {
    const next = {
      ...data.country,
      key: data.country.dial_code,
      dial_code: data.country.dial_code,
      value: data.phoneNumber,
      phoneValue: data.phoneNumber ? data.fullNumber.replace(/\+/g, '') : '',
    };

    setFieldValue(fieldName, next);
    if (markTouched) {
      setTimeout(() => setFieldTouched?.(fieldName, true, true), 0);
    }

    if (data.country?.number_of_digits) {
      setPhoneLength(Number(data.country.number_of_digits));
    }

    Attributes?.extraFunctions?.onChange?.[item.controlName]?.(next);
  };

  const errorText = useMemo(() => {
    if (!error) return '';
    if (typeof error === 'string') return error;
    // phoneNumber yup schema returns nested errors like { value, dial_code }
    if (typeof (error as any)?.value === 'string') return (error as any).value;
    if (typeof (error as any)?.dial_code === 'string')
      return (error as any).dial_code;
    return '';
  }, [error]);

  const isTouched = useMemo(() => {
    if (!touched) return false;
    if (typeof touched === 'boolean') return touched;
    return Boolean((touched as any)?.value || (touched as any)?.dial_code);
  }, [touched]);

  // Hydrate string (or incomplete { phoneValue }) defaults from API into the
  // object shape Yup / consumers expect: { value, dial_code, phoneValue, ... }
  useEffect(() => {
    if (!countries || countries.length === 0) return;

    let rawDigits = '';
    if (typeof value === 'string' && value.trim()) {
      rawDigits = value.replace(/[^\d]/g, '');
    } else if (
      value &&
      typeof value === 'object' &&
      !value?.dial_code &&
      typeof value?.phoneValue === 'string' &&
      value.phoneValue.trim()
    ) {
      rawDigits = value.phoneValue.replace(/[^\d]/g, '');
    } else {
      return;
    }

    if (!rawDigits) return;
    // Avoid re-hydrating the same API string in a setValues loop
    if (hydratedFromRef.current === rawDigits) return;
    hydratedFromRef.current = rawDigits;

    const matched =
      countries.find(c => {
        const dialDigits = (c.dial_code ?? '').replace(/[^\d]/g, '');
        return dialDigits && rawDigits.startsWith(dialDigits);
      }) ??
      countries.find(
        c =>
          (c.code ?? '').toUpperCase() ===
          String(defaultCountry ?? '').toUpperCase(),
      ) ??
      countries[0];

    if (!matched) return;

    const dialDigits = (matched.dial_code ?? '').replace(/[^\d]/g, '');
    const phoneOnly =
      dialDigits && rawDigits.startsWith(dialDigits)
        ? rawDigits.slice(dialDigits.length)
        : rawDigits;

    // Silent hydrate — don't mark touched (avoids flashing type errors)
    onPhoneChange(
      {
        phoneNumber: phoneOnly,
        fullNumber: `+${rawDigits}`,
        country: matched,
      },
      false,
    );
  }, [countries, value, defaultCountry]);

  return (
    <View
      key={key}
      style={[
        styles.inputContainer,
        Attributes.mainContainer,
        item?.mainContainer,
      ]}
    >
      {item.label && (
        <CustomRowView>
          <FieldLabel
            AutoDirection={true}
            style={[
              styles.lable,
              cultureId === 1 ? {} : { fontFamily: Fonts.ternary },
              item?.labelStyle,
            ]}
            label={item.label}
          />
        </CustomRowView>
      )}

      {loading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={globalIconColor ?? Colors.primary} />
        </View>
      ) : (
        <View
          style={[
            localStyles.phoneContainer,
            isRTL ? localStyles.rtlAlign : localStyles.ltrAlign,
          ]}
        >
          <PhoneInputWithFlags
            countries={countries}
            defaultCountry={defaultCountry}
            value={phoneInputValue}
            placeholder={item.placeHolder}
            disabled={fieldState?.disabled}
            selectorDisabled={item?.selectorDisabled}
            onChange={onPhoneChange}
          />
        </View>
      )}

      {!!errorText && isTouched && (
        <CustomRowView style={styles.alertView}>
          <TranslatedText AutoDirection={true} style={styles.alertTextForText}>
            {errorText}
          </TranslatedText>
        </CustomRowView>
      )}
    </View>
  );
};

export default PhoneNumberField;
