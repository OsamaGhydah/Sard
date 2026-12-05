import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  I18nManager,
  Modal,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type {
  Country,
  PhoneChangeResult,
  PhoneInputWithFlagsProps,
} from '@/shared/forms/components/PhoneInputWithFlags/PhoneInputWithFlags.types';
// import { createStyles,styles } from '@/shared/forms/components/PhoneInputWithFlags/PhoneInputWithFlags.styles';
import { styles } from '@/shared/forms/components/PhoneInputWithFlags/PhoneInputWithFlags.styles';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';

const normalizeText = (text?: string) => (text ?? '').toLowerCase().trim();

const digitsOnly = (v: string) => v.replace(/[^\d]/g, '');

// const styles = useMemo(() => createStyles(Colors), []);

const normalizeDialCode = (dialCode: string) => {
  const trimmed = (dialCode ?? '').trim();
  if (!trimmed) return '';
  return trimmed.startsWith('+') ? trimmed : `+${trimmed}`;
};

const getFlagEmojiFromCode = (code?: string) => {
  const cc = (code ?? '').toUpperCase();
  if (cc.length !== 2) return '🏳️';
  const A = 0x1f1e6;
  const base = 'A'.charCodeAt(0);
  const first = cc.charCodeAt(0) - base;
  const second = cc.charCodeAt(1) - base;
  if (first < 0 || first > 25 || second < 0 || second > 25) return '🏳️';
  return String.fromCodePoint(A + first, A + second);
};

const findCountryByCode = (countries: Country[], code?: string) => {
  const target = (code ?? '').toUpperCase();
  if (!target) return undefined;
  return countries.find(c => (c.code ?? '').toUpperCase() === target);
};

const findCountryByDialPrefix = (countries: Country[], rawValue: string) => {
  const v = rawValue.trim();
  if (!v) return undefined;

  // prefer "+<digits>" matching, fallback to digit-prefix matching
  const candidates = countries
    .map(c => ({ country: c, dial: normalizeDialCode(c.dial_code) }))
    .filter(x => !!x.dial);

  const byPlus = v.startsWith('+')
    ? candidates
        .filter(x => v.startsWith(x.dial))
        .sort((a, b) => b.dial.length - a.dial.length)[0]?.country
    : undefined;
  if (byPlus) return byPlus;

  const digits = digitsOnly(v);
  const byDigits = candidates
    .map(x => ({ country: x.country, dialDigits: digitsOnly(x.dial) }))
    .filter(x => !!x.dialDigits)
    .filter(x => digits.startsWith(x.dialDigits))
    .sort((a, b) => b.dialDigits.length - a.dialDigits.length)[0]?.country;

  return byDigits;
};

const parseInitial = (
  countries: Country[],
  value: string | undefined,
  defaultCountry: string | undefined,
) => {
  const safeCountries = countries ?? [];
  const fallback =
    findCountryByCode(safeCountries, defaultCountry) ?? safeCountries[0];
  const raw = (value ?? '').trim();
  if (!raw) {
    return { country: fallback, phoneNumber: '' };
  }

  const matched =
    findCountryByDialPrefix(safeCountries, raw) ??
    findCountryByCode(safeCountries, defaultCountry) ??
    safeCountries[0];

  const dialDigits = matched
    ? digitsOnly(normalizeDialCode(matched.dial_code))
    : '';
  const rawDigits = digitsOnly(raw);

  const withoutDial =
    raw.startsWith('+') && matched
      ? digitsOnly(raw.replace(normalizeDialCode(matched.dial_code), ''))
      : dialDigits && rawDigits.startsWith(dialDigits)
        ? rawDigits.slice(dialDigits.length)
        : rawDigits;

  return { country: matched, phoneNumber: withoutDial };
};

function PhoneInputWithFlagsComponent(props: PhoneInputWithFlagsProps) {
  const {
    countries,
    value,
    defaultCountry,
    placeholder,
    disabled,
    selectorDisabled,
    onChange,
    onBlur,
    onFocus,
  } = props;
  const isRTL = I18nManager.isRTL;

  const initial = useMemo(
    () => parseInitial(countries, value, defaultCountry),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [countries, defaultCountry],
  );

  const [selectedCountry, setSelectedCountry] = useState<Country | undefined>(
    initial.country,
  );
  const [phoneNumber, setPhoneNumber] = useState<string>(initial.phoneNumber);
  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState('');

  const lastPropValueRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    // Sync only when `value` changes from outside (controlled mode).
    if (value === undefined) return;
    if (value === lastPropValueRef.current) return;
    lastPropValueRef.current = value;

    const parsed = parseInitial(
      countries,
      value,
      selectedCountry?.code ?? defaultCountry,
    );
    setSelectedCountry(parsed.country);
    setPhoneNumber(parsed.phoneNumber);
  }, [value, countries, defaultCountry, selectedCountry?.code]);

  // Ensure we always have a country when list changes.
  useEffect(() => {
    if (selectedCountry) return;
    const fallback =
      findCountryByCode(countries, defaultCountry) ?? countries[0];
    setSelectedCountry(fallback);
  }, [countries, defaultCountry, selectedCountry]);

  const dialCode = useMemo(() => {
    return selectedCountry ? normalizeDialCode(selectedCountry.dial_code) : '+';
  }, [selectedCountry]);

  const flag = useMemo(() => {
    if (!selectedCountry) return '🏳️';
    return selectedCountry.flag ?? getFlagEmojiFromCode(selectedCountry.code);
  }, [selectedCountry]);

  const filteredCountries = useMemo(() => {
    const q = normalizeText(search);
    if (!q) return countries;
    return (countries ?? []).filter(c => {
      const name = normalizeText(c.name);
      const code = normalizeText(c.code);
      const dial = normalizeText(c.dial_code);
      return name.includes(q) || code.includes(q) || dial.includes(q);
    });
  }, [countries, search]);

  const emitChange = useCallback(
    (nextCountry: Country | undefined, nextPhone: string) => {
      if (!onChange || !nextCountry) return;
      const dial = normalizeDialCode(nextCountry.dial_code);
      const phoneDigits = digitsOnly(nextPhone);
      const fullNumber = `${dial}${phoneDigits}`;
      const result: PhoneChangeResult = {
        phoneNumber: phoneDigits,
        fullNumber,
        country: nextCountry,
      };
      onChange(result);
    },
    [onChange],
  );

  const openModal = useCallback(() => {
    if (disabled) return;
    setSearch('');
    setModalVisible(true);
  }, [disabled]);

  const closeModal = useCallback(() => setModalVisible(false), []);

  const countryMaxDigits = useMemo(() => {
    const n = Number(selectedCountry?.number_of_digits);
    if (!Number.isNaN(n) && n > 0) return n;
    return undefined;
  }, [selectedCountry?.number_of_digits]);

  const onSelectCountry = useCallback(
    (c: Country) => {
      setSelectedCountry(c);
      setPhoneNumber('');
      emitChange(c, '');
      closeModal();
    },
    [closeModal, emitChange, phoneNumber],
  );

  const onChangePhone = useCallback(
    (t: string) => {
      const nextRaw = digitsOnly(t);
      const next =
        countryMaxDigits != null ? nextRaw.slice(0, countryMaxDigits) : nextRaw;
      setPhoneNumber(next);
      emitChange(selectedCountry, next);
    },
    [countryMaxDigits, emitChange, selectedCountry],
  );

  const keyExtractor = useCallback(
    (item: Country, index: number) => `${item.code}-${index}`,
    [],
  );

  const phonePlaceholder = useMemo(() => {
    const countryDigits = Number(selectedCountry?.number_of_digits);
    if (!Number.isNaN(countryDigits) && countryDigits > 0) {
      return 'X'.repeat(countryDigits);
    }
    return placeholder ? translateKey(placeholder) : translateKey('Phone number');
  }, [placeholder, selectedCountry?.number_of_digits]);

  const renderCountryItem = useCallback(
    ({ item }: { item: Country }) => {
      const itemFlag = item.flag ?? getFlagEmojiFromCode(item.code);
      return (
        <TouchableOpacity
          disabled={disabled}
          onPress={() => onSelectCountry(item)}
        >
          <View style={styles.countryRow}>
            <Text style={styles.flagText}>{itemFlag}</Text>
            <Text style={styles.countryName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.countryDial}>
              {normalizeDialCode(item.dial_code)}
            </Text>
          </View>
        </TouchableOpacity>
      );
    },
    [disabled, onSelectCountry],
  );

  return (
    <View style={[styles.container, disabled && styles.disabled]}>
      <View style={styles.inputRow}>
        <Pressable
          accessibilityRole="button"
          onPress={openModal}
          disabled={disabled || selectorDisabled}
          style={styles.leftPicker}
        >
          <Text style={styles.flagText}>{flag}</Text>
          <Text style={styles.dialCodeText}>{dialCode}</Text>
          {disabled || selectorDisabled ? (
            <Text style={styles.chevronText}> </Text>
          ) : (
            <Text style={styles.chevronText}>{isRTL ? '▼' : '▼'}</Text>
          )}
        </Pressable>

        <TextInput
          style={styles.phoneInput}
          editable={!disabled}
          keyboardType="number-pad"
          value={phoneNumber}
          placeholder={phonePlaceholder}
          maxLength={countryMaxDigits}
          onChangeText={onChangePhone}
          onBlur={onBlur}
          onFocus={onFocus}
          textAlign={isRTL ? 'right' : 'left'}
        />
      </View>

      <Modal
        transparent
        visible={modalVisible}
        animationType="slide"
        onRequestClose={closeModal}
      >
        <Pressable style={styles.modalBackdrop} onPress={closeModal}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>
                {translateKey('Choose Country')}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Text style={styles.closeText}>{translateKey('Close')}</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder={translateKey('Search')}
              style={styles.searchInput}
              editable={!disabled}
              autoCorrect={false}
              autoCapitalize="none"
              textAlign={isRTL ? 'right' : 'left'}
            />

            <FlatList
              data={filteredCountries}
              keyExtractor={keyExtractor}
              renderItem={renderCountryItem}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={
                <Text style={styles.emptyText}>
                  {translateKey('No countries found')}
                </Text>
              }
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

export const PhoneInputWithFlags = memo(PhoneInputWithFlagsComponent);
export default PhoneInputWithFlags;
