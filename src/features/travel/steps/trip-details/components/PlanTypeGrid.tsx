import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { brandColors } from '@/shared/theme/brandTokens';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { TRAVEL_TEST_DATA } from '@/testData';
import { BORDER, InfoNote, useRow } from '@/features/travel/components/TravelForm';
import type { TravelPlanType } from '@/features/travel/types';

// "Who is travelling?" 3 x 2 grid of plan types.
const PlanTypeGrid = ({
  value,
  onChange,
}: {
  value: TravelPlanType;
  onChange: (id: TravelPlanType) => void;
}) => {
  const row = useRow();
  const selected = TRAVEL_TEST_DATA.planTypes.find(p => p.id === value);
  return (
    <>
      <View style={[styles.grid, row]}>
        {TRAVEL_TEST_DATA.planTypes.map(p => {
          const on = p.id === value;
          return (
            <TouchableOpacity
              key={p.id}
              activeOpacity={0.85}
              onPress={() => onChange(p.id)}
              style={[styles.tile, on && styles.tileOn]}
            >
              {on && (
                <View style={styles.check}>
                  <BrandIcon name="check" size={widthPercentage(3)} color="#FFFFFF" />
                </View>
              )}
              <View style={[styles.iconBox, on && styles.iconBoxOn]}>
                <BrandIcon
                  name={p.icon}
                  size={widthPercentage(5)}
                  color={on ? '#FFFFFF' : brandColors.brandBlue}
                />
              </View>
              <TranslatedText style={styles.label}>{p.label}</TranslatedText>
              <TranslatedText style={styles.hint} numberOfLines={1}>
                {p.hint}
              </TranslatedText>
            </TouchableOpacity>
          );
        })}
      </View>
      {selected && <InfoNote text={selected.note} />}
    </>
  );
};

const styles = StyleSheet.create({
  grid: { flexWrap: 'wrap', gap: widthPercentage(2.5) },
  tile: {
    width: '31%',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: widthPercentage(3.5),
    paddingVertical: heightPercentage(1.4),
    paddingHorizontal: widthPercentage(1),
  },
  tileOn: { borderColor: brandColors.brandBlue, backgroundColor: brandColors.surfaceTint },
  check: {
    position: 'absolute',
    top: -widthPercentage(2),
    start: -widthPercentage(2),
    width: widthPercentage(5.5),
    height: widthPercentage(5.5),
    borderRadius: widthPercentage(2.75),
    backgroundColor: brandColors.brandBlue,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBox: {
    width: widthPercentage(9.5),
    height: widthPercentage(9.5),
    borderRadius: widthPercentage(2.5),
    backgroundColor: brandColors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: heightPercentage(0.8),
  },
  iconBoxOn: { backgroundColor: brandColors.brandBlue },
  label: { color: brandColors.textPrimary, fontSize: widthPercentage(3.5), fontWeight: '700', textAlign: 'center' },
  hint: { color: brandColors.textSecondary, fontSize: widthPercentage(2.8), textAlign: 'center' },
});

export default PlanTypeGrid;
