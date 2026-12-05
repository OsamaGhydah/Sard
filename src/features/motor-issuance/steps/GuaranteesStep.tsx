// A6 · Guarantees: cover amounts, deductibles and options. Price updates live.
// Rules: "Other amount" must stay within the guarantee's min / max;
// collision cover can never exceed the vehicle's insured value.
import React, { useEffect, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { PageTitle, Pill, Section, SummaryBar, TrText, useIssuanceStyles } from '../components/IssuanceUI';
import StepScaffold from '../components/StepScaffold';
import { formatAmount, GUARANTEES } from '../data/catalog';
import { MotorIssuance } from '../hooks/useMotorIssuance';
import { Guarantee } from '../types';

// Guarantees capped by the vehicle's insured value.
const CAPPED_BY_INSURED_VALUE = ['collision'];

const GuaranteeCard = ({
  g,
  max,
  amount,
  onChange,
}: {
  g: Guarantee;
  max: number; // effective max (may be lower than g.max)
  amount: number;
  onChange: (n: number) => void;
}) => {
  const { Colors, styles, row, align, isRTL } = useIssuanceStyles();
  const options = g.options.filter(o => o <= max);
  const isCustom = !options.includes(amount);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState(false);
  const noDeductible = g.deductibleLabel === 'No deductible';
  const capped = max < g.max;

  const commit = () => {
    const n = Number(draft.replace(/\D/g, ''));
    if (!n) {
      setEditing(false);
      setError(false);
      return;
    }
    if (n < g.min || n > max) {
      setError(true); // keep the input open until the amount is valid
      return;
    }
    setError(false);
    setEditing(false);
    onChange(n);
  };

  return (
    <View style={styles.pkg}>
      <View style={[row, { alignItems: 'flex-start', gap: 8 }]}>
        <TranslatedText style={[styles.cardTitle, styles.flex1, align]}>{g.name}</TranslatedText>
        <Pill text={g.deductibleLabel} tone={noDeductible ? 'success' : 'warning'} />
      </View>
      <TranslatedText style={[styles.pkgTagline, align]}>{g.description}</TranslatedText>
      <TranslatedText style={[styles.gridLabel, align]}>Cover amount (MRU)</TranslatedText>

      <View style={[row, styles.chipRow]}>
        {options.map(o => {
          const active = o === amount && !editing;
          return (
            <TouchableOpacity
              key={o}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => {
                setEditing(false);
                setError(false);
                onChange(o);
              }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{formatAmount(o)}</Text>
            </TouchableOpacity>
          );
        })}
        {editing ? (
          <TextInput
            autoFocus
            style={[
              styles.chip,
              styles.chipOther,
              styles.chipText,
              { textAlign: isRTL ? 'right' : 'left' },
              error && { borderColor: Colors.error, borderStyle: 'solid' },
            ]}
            keyboardType="number-pad"
            value={draft}
            onChangeText={t => {
              setError(false);
              const d = t.replace(/\D/g, '');
              setDraft(d ? formatAmount(Number(d)) : '');
            }}
            onBlur={commit}
            onSubmitEditing={commit}
          />
        ) : (
          <TouchableOpacity
            style={[styles.chip, styles.chipOther, isCustom && styles.chipActive]}
            onPress={() => {
              setDraft(isCustom ? formatAmount(amount) : '');
              setEditing(true);
            }}
          >
            {isCustom ? (
              <Text style={[styles.chipText, styles.chipTextActive]}>{formatAmount(amount)}</Text>
            ) : (
              <TranslatedText style={[styles.chipText, styles.chipOtherText]}>Other amount</TranslatedText>
            )}
          </TouchableOpacity>
        )}
      </View>

      <TrText
        style={[error ? styles.errorText : styles.rangeText, align]}
        params={{ min: formatAmount(g.min), max: formatAmount(max) }}
      >
        {error ? 'Enter an amount between {min} and {max} MRU.' : 'Minimum {min} · Maximum {max} MRU'}
      </TrText>
      {capped && !error && (
        <TranslatedText style={[styles.rangeText, align]}>Capped at your vehicle's insured value.</TranslatedText>
      )}
    </View>
  );
};

const GuaranteesStep = ({ issuance }: { issuance: MotorIssuance }) => {
  const { state, update, goTo, guarantees, premium, selectedPackage, nextAfterGuarantees } = issuance;
  const { Colors, styles, row, align } = useIssuanceStyles();
  const insured = Number(state.insuredValue.replace(/\D/g, '')) || Infinity;

  const maxFor = (g: Guarantee) =>
    CAPPED_BY_INSURED_VALUE.includes(g.key) ? Math.min(g.max, insured) : g.max;
  const amountFor = (g: Guarantee) => state.guaranteeAmounts[g.key] ?? g.defaultAmount;

  // If the insured value went down (A5), pull capped covers back under it.
  useEffect(() => {
    const fixes: Record<string, number> = {};
    guarantees.forEach(g => {
      const max = maxFor(g);
      if (amountFor(g) > max) {
        fixes[g.key] = [...g.options].reverse().find(o => o <= max) ?? max;
      }
    });
    if (Object.keys(fixes).length) {
      update({ guaranteeAmounts: { ...state.guaranteeAmounts, ...fixes } });
    }
    // Runs when the guarantees or the insured value change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guarantees, insured]);

  const setAmount = (key: string, n: number) =>
    update({ guaranteeAmounts: { ...state.guaranteeAmounts, [key]: n } });

  const isRecommended = guarantees.every(g => amountFor(g) === Math.min(g.defaultAmount, maxFor(g)));
  const restoreRecommended = () =>
    update({
      guaranteeAmounts: Object.fromEntries(GUARANTEES.map(g => [g.key, Math.min(g.defaultAmount, maxFor(g))])),
    });

  const groups = [
    { key: 'vehicle', title: 'Vehicle protection', icon: 'car' as const },
    { key: 'people', title: 'People protection', icon: 'users' as const },
  ];

  return (
    <StepScaffold
      bar={
        <SummaryBar
          price={premium}
          cta={nextAfterGuarantees === 'photos' ? 'Continue · Vehicle photos' : 'Submit for underwriting'}
          onPress={() => goTo(nextAfterGuarantees)}
        />
      }
    >
      <PageTitle title="Guarantees" accent="and options." />

      <Section
        title="Guarantees"
        subtitle="We picked amounts that suit your vehicle. Change them if you like and the price updates instantly."
        badge={selectedPackage ? 'Package {n}' : undefined}
        badgeParams={selectedPackage ? { n: String(selectedPackage.id) } : undefined}
      >
        {/* Legend */}
        <View style={[row, styles.banner, { backgroundColor: '#F6F8FA', alignItems: 'flex-start', gap: 12 }]}>
          {[
            { icon: 'shield_check' as const, title: 'Cover amount', hint: 'The most we pay for this guarantee' },
            { icon: 'info' as const, title: 'Deductible', hint: 'What you pay yourself on each claim' },
          ].map(item => (
            <View key={item.title} style={[row, styles.flex1, { gap: 6, alignItems: 'flex-start' }]}>
              <BrandIcon name={item.icon} size={18} color={Colors.secondary} />
              <View style={styles.flex1}>
                <TranslatedText style={[styles.docTitle, align]}>{item.title}</TranslatedText>
                <TranslatedText style={[styles.docHint, align]}>{item.hint}</TranslatedText>
              </View>
            </View>
          ))}
        </View>

        {!isRecommended && (
          <TouchableOpacity onPress={restoreRecommended} style={{ marginBottom: 8 }}>
            <TranslatedText style={[styles.linkText, align]}>Restore recommended amounts</TranslatedText>
          </TouchableOpacity>
        )}

        {groups.map(group => {
          const items = guarantees.filter(g => g.group === group.key);
          if (!items.length) return null;
          return (
            <View key={group.key} style={{ marginTop: 8 }}>
              <View style={[row, { alignItems: 'center', gap: 8, marginBottom: 10 }]}>
                <View style={styles.cardIcon}>
                  <BrandIcon name={group.icon} size={18} color={Colors.secondary} />
                </View>
                <TranslatedText style={[styles.cardTitle, align]}>{group.title}</TranslatedText>
                <TrText style={styles.mutedSmall} params={{ n: String(items.length) }}>
                  {'{n} guarantees'}
                </TrText>
              </View>
              {items.map(g => (
                <GuaranteeCard
                  key={g.key}
                  g={g}
                  max={maxFor(g)}
                  amount={amountFor(g)}
                  onChange={n => setAmount(g.key, n)}
                />
              ))}
            </View>
          );
        })}
      </Section>
    </StepScaffold>
  );
};

export default GuaranteesStep;
