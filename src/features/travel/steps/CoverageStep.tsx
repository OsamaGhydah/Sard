import React from 'react';
import { StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { TRAVEL_TEST_DATA } from '@/testData';
import {
  BORDER,
  PrimaryAction,
  SectionTitle,
  StepIntro,
  StepScaffold,
  useRow,
} from '@/features/travel/components/TravelForm';
import { TotalBar } from '@/features/travel/components/TravelWidgets';
import {
  formatAmount,
  labelOf,
  pricing,
  TravelStepProps,
} from '@/features/travel/hooks/useTravelJourney';
import type { CoverageTag } from '@/features/travel/types';

const ICON_BOX = widthPercentage(10);

const IconBox = ({ name, on }: { name: BrandIconName; on?: boolean }) => (
  <View style={[styles.iconBox, on && styles.iconBoxOn]}>
    <BrandIcon name={name} size={widthPercentage(5)} color={on ? '#FFFFFF' : brandColors.brandBlue} />
  </View>
);

const Tag = ({ tag }: { tag: CoverageTag }) => (
  <View style={[styles.tag, tag.tone === 'warning' ? styles.tagWarn : styles.tagNeutral]}>
    <TranslatedText style={[styles.tagText, tag.tone === 'warning' ? styles.tagTextWarn : styles.tagTextNeutral]}>
      {tag.text}
    </TranslatedText>
  </View>
);

// Step 2: base coverage (included) + optional add-ons. Total updates live.
const CoverageStep = ({ data, update, onNext }: TravelStepProps) => {
  const row = useRow();
  const isRTL = useRTLDirection();
  const align = { textAlign: isRTL ? 'right' : 'left' } as const;
  const price = pricing(data);
  const cur = TRAVEL_TEST_DATA.currency;
  const { coverage, addons } = TRAVEL_TEST_DATA;

  const toggle = (id: string) =>
    update(d => ({
      addons: d.addons.includes(id) ? d.addons.filter(a => a !== id) : [...d.addons, id],
    }));

  const summary = [
    `${labelOf(TRAVEL_TEST_DATA.planTypes, data.planType)} plan`,
    labelOf(TRAVEL_TEST_DATA.zones, data.zoneId),
    `${price?.days ?? '-'} days`,
    `${data.travellers.length} travellers`,
  ].join(' · ');

  return (
    <StepScaffold
      footer={
        <>
          {price && <TotalBar label="Total" amount={price.total} />}
          <PrimaryAction variant="navy" label="Continue · Passports" onPress={onNext} />
        </>
      }
    >
      <StepIntro title="Choose your" accent="coverage." subtitle={summary} />

      {/* Base coverage */}
      <View style={styles.base}>
        <View style={[row, styles.baseHead]}>
          <View style={styles.flex}>
            <TranslatedText style={[styles.baseTitle, align]}>Basic coverage</TranslatedText>
            <TranslatedText style={[styles.muted, align]}>
              {`Included in the plan · ${coverage.length} covers`}
            </TranslatedText>
          </View>
          {price && (
            <TranslatedText style={styles.basePrice}>{`${formatAmount(price.base)} ${cur}`}</TranslatedText>
          )}
        </View>
        {coverage.map(c => (
          <View key={c.id} style={[row, styles.item]}>
            <IconBox name={c.icon} />
            <View style={styles.flex}>
              <TranslatedText style={[styles.itemLabel, align]}>{c.label}</TranslatedText>
              {c.hint && <TranslatedText style={[styles.itemHint, align]}>{c.hint}</TranslatedText>}
            </View>
            {c.limit && <TranslatedText style={styles.limit}>{c.limit}</TranslatedText>}
          </View>
        ))}
      </View>

      {/* Add-ons */}
      <SectionTitle title={`Additional covers · ${addons.length}`} />
      {addons.map(a => {
        const on = data.addons.includes(a.id);
        return (
          <TouchableOpacity
            key={a.id}
            activeOpacity={0.85}
            onPress={() => toggle(a.id)}
            style={[row, styles.addon, on && styles.addonOn]}
          >
            <IconBox name={a.icon} on={on} />
            <View style={styles.flex}>
              <TranslatedText style={[styles.itemLabel, align]}>{a.label}</TranslatedText>
              {a.limit && (
                <TranslatedText style={[styles.addonLimit, align]}>{`Coverage limit: ${a.limit}`}</TranslatedText>
              )}
              {!!a.tags?.length && (
                <View style={[row, styles.tags]}>
                  {a.tags.map(t => (
                    <Tag key={t.text} tag={t} />
                  ))}
                </View>
              )}
            </View>
            <Switch
              value={on}
              onValueChange={() => toggle(a.id)}
              trackColor={{ true: brandColors.brandBlue, false: '#C9D3DD' }}
              thumbColor="#FFFFFF"
            />
          </TouchableOpacity>
        );
      })}
    </StepScaffold>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  muted: { color: brandColors.textSecondary, fontSize: widthPercentage(3) },

  // Base coverage card (blue outline, items separated by hairlines)
  base: {
    marginTop: heightPercentage(2),
    backgroundColor: '#FFFFFF',
    borderRadius: widthPercentage(4),
    borderWidth: 1.5,
    borderColor: brandColors.brandBlue,
    paddingHorizontal: widthPercentage(4),
    paddingTop: widthPercentage(4),
  },
  baseHead: { alignItems: 'flex-start', gap: widthPercentage(2), paddingBottom: heightPercentage(1.2) },
  baseTitle: { color: brandColors.textPrimary, fontSize: widthPercentage(4.2), fontWeight: '700' },
  basePrice: { color: brandColors.navy, fontSize: widthPercentage(4), fontWeight: '700' },
  item: {
    alignItems: 'center',
    gap: widthPercentage(3),
    paddingVertical: heightPercentage(1.4),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: BORDER,
  },
  itemLabel: {
    color: brandColors.textPrimary,
    fontSize: widthPercentage(3.6),
    fontWeight: '700',
    lineHeight: widthPercentage(5.2),
  },
  itemHint: {
    color: brandColors.textSecondary,
    fontSize: widthPercentage(3),
    lineHeight: widthPercentage(4.4),
    marginTop: 2,
  },
  limit: { color: brandColors.navy, fontSize: widthPercentage(3.4), fontWeight: '700' },

  iconBox: {
    width: ICON_BOX,
    height: ICON_BOX,
    borderRadius: widthPercentage(2.8),
    backgroundColor: brandColors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxOn: { backgroundColor: brandColors.brandBlue },

  // Add-on cards
  addon: {
    alignItems: 'center',
    gap: widthPercentage(3),
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: widthPercentage(4),
    paddingHorizontal: widthPercentage(3.5),
    paddingVertical: heightPercentage(1.8),
    marginBottom: heightPercentage(1.2),
  },
  addonOn: { borderColor: brandColors.brandBlue, backgroundColor: brandColors.surfaceTint },
  addonLimit: { color: brandColors.brandBlue, fontSize: widthPercentage(3), marginTop: 2 },
  tags: { flexWrap: 'wrap', gap: widthPercentage(1.5), marginTop: heightPercentage(0.8) },
  tag: {
    borderRadius: widthPercentage(3),
    paddingHorizontal: widthPercentage(2.5),
    paddingVertical: 2,
  },
  tagWarn: { backgroundColor: brandColors.warningBg },
  tagNeutral: { backgroundColor: brandColors.background, borderWidth: 1, borderColor: BORDER },
  tagText: { fontSize: widthPercentage(2.8), fontWeight: '700' },
  tagTextWarn: { color: brandColors.warning },
  tagTextNeutral: { color: brandColors.textSecondary },
});

export default CoverageStep;
