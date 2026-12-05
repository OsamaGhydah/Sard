// A5 · Choose usage first, then the packages available for it.
// States (Figma): old vehicle → only packages within their age limit;
// insured value outside the accepted range; start date in the past.
import React, { useEffect } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import {
  Banner,
  Field,
  PageTitle,
  Pill,
  Section,
  SummaryBar,
  TrText,
  useIssuanceStyles,
} from '../components/IssuanceUI';
import StepScaffold from '../components/StepScaffold';
import { formatAmount, USAGES } from '../data/catalog';
import { MotorIssuance } from '../hooks/useMotorIssuance';

const amountInput = (t: string) => {
  const digits = t.replace(/\D/g, '');
  return digits ? formatAmount(Number(digits)) : '';
};

const PACKAGE_ICON = { 1: 'shield', 2: 'lock', 3: 'car', 4: 'shield_check' } as const;
const AGE_PILL: Record<number, string> = {
  4: 'Up to 4 years only',
  8: 'Up to 8 years only',
  12: 'Up to 12 years only',
};

const PlanStep = ({ issuance }: { issuance: MotorIssuance }) => {
  const { state, update, goTo, packages, eligiblePackages, premium, endDate, planErrors, vehicleAge, valueRange } = issuance;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const vehicle = state.vehicle!;

  // Keep a valid selection: default to "most popular" (or the first allowed),
  // and drop a package the vehicle's age no longer allows.
  useEffect(() => {
    const current = eligiblePackages.find(p => p.id === state.packageId);
    if (!current && eligiblePackages.length) {
      const best = eligiblePackages.find(p => p.mostPopular) ?? eligiblePackages[0];
      update({ packageId: best.id });
    }
  }, [eligiblePackages, state.packageId, update]);

  const usageLabel = USAGES.find(u => u.key === state.usage)?.label ?? '';
  const onlyLiability = eligiblePackages.length === 1;

  const cta = planErrors.startDate
    ? 'Adjust the date to continue'
    : planErrors.insuredValue || planErrors.newValue
    ? 'Adjust the amount to continue'
    : !state.packageId
    ? 'Choose a package'
    : 'Continue · Guarantees and options';
  const canContinue = cta === 'Continue · Guarantees and options';

  return (
    <StepScaffold
      bar={<SummaryBar price={premium} cta={cta} disabled={!canContinue} onPress={() => goTo('guarantees')} />}
    >
      <PageTitle title="Choose your" accent="package." />
      <Text style={[styles.pageSubtitle, align, { marginTop: -8, marginBottom: 12 }]}>
        {`${vehicle.makeModel} ${vehicle.year} · ${vehicle.plateNumber}`}
      </Text>

      {/* 1 · Usage */}
      <Section title="How do you use your vehicle?" subtitle="We show the packages and prices for your usage." badge="Step 1 of 3">
        <View style={[row, styles.tileGrid]}>
          {USAGES.map(u => {
            const active = u.key === state.usage;
            return (
              <TouchableOpacity
                key={u.key}
                style={[row, styles.usageTile, active && styles.tileActive]}
                onPress={() => update({ usage: u.key })}
              >
                <View style={[styles.tileIcon, active && styles.tileIconActive]}>
                  <BrandIcon name={u.icon} size={18} color={active ? Colors.white : Colors.secondary} />
                </View>
                <View style={styles.flex1}>
                  <TranslatedText style={[styles.tileLabel, align]} numberOfLines={1}>{u.label}</TranslatedText>
                  <TranslatedText style={[styles.tileHint, align]} numberOfLines={1}>{u.hint}</TranslatedText>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </Section>

      {/* 2 · Period and value */}
      <Section title="Period and value" badge="Step 2 of 3">
        <View style={[row, styles.grid]}>
          <Field
            label="Cover start date"
            icon="calendar"
            value={state.startDate}
            onChangeText={t => update({ startDate: t })}
            placeholder="dd/mm/yyyy"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            error={planErrors.startDate?.text}
            params={planErrors.startDate?.params}
            containerStyle={styles.half}
          />
          <Field label="End date" locked value={planErrors.startDate ? '—' : endDate} containerStyle={styles.half} />
        </View>
        {!planErrors.startDate && (
          <TranslatedText style={[styles.hintText, align, { marginTop: -8, marginBottom: 12 }]}>
            Cover lasts 12 months (a full year).
          </TranslatedText>
        )}

        <View style={[row, styles.grid]}>
          <Field
            label="Insured value today (MRU)"
            required
            icon="credit_card"
            keyboardType="number-pad"
            value={state.insuredValue}
            onChangeText={t => update({ insuredValue: amountInput(t) })}
            placeholder="650,000"
            containerStyle={styles.half}
            invalid={!!planErrors.insuredValue}
          />
          <Field
            label="Price when new (MRU)"
            required
            icon="credit_card"
            keyboardType="number-pad"
            value={state.newValue}
            onChangeText={t => update({ newValue: amountInput(t) })}
            placeholder="1,450,000"
            containerStyle={styles.half}
          />
        </View>
        {/* Range message spans both columns. */}
        {planErrors.insuredValue ? (
          <TrText style={[styles.errorText, align, { marginTop: -8 }]} params={planErrors.insuredValue.params}>
            {planErrors.insuredValue.text}
          </TrText>
        ) : valueRange ? (
          <TrText
            style={[styles.hintText, align, { marginTop: -8 }]}
            params={{ min: formatAmount(valueRange.min), max: formatAmount(valueRange.max) }}
          >
            {'Accepted for your vehicle: {min} – {max} MRU · based on its age and price when new.'}
          </TrText>
        ) : null}
      </Section>

      {/* 3 · Package */}
      <Section title="Choose your package" badge="Step 3 of 3">
        <TrText style={[styles.cardSubtitle, align, { marginTop: -10, marginBottom: 12 }]} params={{ usage: usageLabel }}>
          {'Packages and prices for “{usage}” use.'}
        </TrText>
        {onlyLiability && (
          <Banner
            tone="warning"
            icon="info"
            text="Your vehicle is {age} years old, so only the Liability package is available."
            params={{ age: String(vehicleAge) }}
          />
        )}
        {packages.map(p => {
          const active = p.id === state.packageId;
          const disabled = p.ageLimited;
          return (
            <TouchableOpacity
              key={p.id}
              disabled={disabled}
              activeOpacity={0.8}
              style={[styles.pkg, active && styles.pkgActive, disabled && styles.pkgDisabled]}
              onPress={() => update({ packageId: p.id })}
            >
              <View style={[row, { alignItems: 'flex-start', gap: 10 }]}>
                <View style={[styles.radio, active && styles.radioOn, { marginTop: 2 }]}>
                  {active && <View style={styles.radioDot} />}
                </View>
                <View style={styles.flex1}>
                  <View style={[row, { alignItems: 'center', gap: 6 }]}>
                    <BrandIcon name={PACKAGE_ICON[p.id]} size={16} color={disabled ? Colors.iconInactive : Colors.secondary} />
                    <TranslatedText style={[styles.pkgName, align, { marginTop: 0 }]}>{p.name}</TranslatedText>
                  </View>
                  <TranslatedText style={[styles.pkgTagline, align]}>{p.tagline}</TranslatedText>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.pkgPrice, { marginTop: 0 }]}>{formatAmount(p.annualPremium)}</Text>
                  <TranslatedText style={styles.tileHint}>MRU / year</TranslatedText>
                </View>
              </View>

              <View style={[row, { flexWrap: 'wrap', gap: 6, marginTop: 8 }]}>
                {disabled && p.maxVehicleAge !== undefined && (
                  <Pill text={AGE_PILL[p.maxVehicleAge]} tone="error" />
                )}
                {p.mostPopular && !disabled && <Pill text="Most popular" tone="success" />}
                {p.requiresPhotos && <Pill text="Requires 4 photos" tone="warning" />}
              </View>

              <View style={[row, { flexWrap: 'wrap', marginTop: 6 }]}>
                {p.includes.map(inc => (
                  <View key={inc} style={[row, styles.pkgInclude, { width: '50%' }]}>
                    <BrandIcon name="check_circle" size={14} color={disabled ? Colors.iconInactive : Colors.success} />
                    <TranslatedText style={[styles.pkgIncludeText, styles.flex1, align]} numberOfLines={2}>{inc}</TranslatedText>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          );
        })}
      </Section>
    </StepScaffold>
  );
};

export default PlanStep;
