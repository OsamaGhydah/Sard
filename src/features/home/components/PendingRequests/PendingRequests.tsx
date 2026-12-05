import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { smallTextSize, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { HomeRequest } from '@/features/home/hooks/useHomeData';
import { HOME_BORDER, HOME_RADIUS, HOME_TILE, rowDir, textAlign } from '../homeStyles';

type Props = {
  requests: HomeRequest[];
  onPress: (request: HomeRequest) => void;
  onPay: (request: HomeRequest) => void;
};

const KIND_ICON: Record<HomeRequest['kind'], BrandIconName> = {
  claim: 'alert_circle',
  endorsement: 'endorsement',
  quote: 'calculator',
};

const STATUS: Record<
  Exclude<HomeRequest['status'], 'payable'>,
  { label: string; color: string; bg: string }
> = {
  review: { label: 'Under review', color: brandColors.brandBlue, bg: brandColors.surfaceTint },
  study: { label: 'Under study', color: brandColors.warning, bg: brandColors.warningBg },
};

// "Pending requests": one card with a row per claim / endorsement / quote.
const PendingRequests = ({ requests, onPress, onPay }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <View style={styles.card}>
      {requests.map((r, i) => (
        <TouchableOpacity
          key={r.id}
          style={[styles.row, rowDir(isRTL), i > 0 && styles.divider]}
          onPress={() => onPress(r)}
          activeOpacity={0.7}
        >
          <View style={styles.iconTile}>
            <BrandIcon name={KIND_ICON[r.kind]} size={20} color={Colors.secondary} />
          </View>
          <View style={styles.texts}>
            <Text style={[styles.title, textAlign(isRTL)]} numberOfLines={1}>
              <TranslatedText style={styles.title}>{r.title}</TranslatedText>
              {r.reference && r.kind === 'claim' ? ` ${r.reference}` : ''}
            </Text>
            <Text style={[styles.subtitle, textAlign(isRTL)]} numberOfLines={1}>
              <TranslatedText style={styles.subtitle}>{r.subtitle}</TranslatedText>
              {r.reference && r.kind !== 'claim' ? ` ${r.reference}` : ''}
            </Text>
          </View>
          {r.status === 'payable' ? (
            <TouchableOpacity style={styles.payButton} onPress={() => onPay(r)}>
              <TranslatedText style={styles.payText}>Buy</TranslatedText>
            </TouchableOpacity>
          ) : (
            <View style={[styles.chip, { backgroundColor: STATUS[r.status].bg }]}>
              <TranslatedText style={[styles.chipText, { color: STATUS[r.status].color }]}>
                {STATUS[r.status].label}
              </TranslatedText>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    card: {
      borderRadius: HOME_RADIUS,
      borderWidth: 1,
      borderColor: HOME_BORDER,
      backgroundColor: theme.white,
      paddingHorizontal: widthPercentage(3.5),
    },
    row: {
      alignItems: 'center',
      gap: widthPercentage(3),
      paddingVertical: heightPercentage(1.5),
    },
    divider: { borderTopWidth: 1, borderTopColor: HOME_BORDER },
    iconTile: {
      width: HOME_TILE,
      height: HOME_TILE,
      borderRadius: HOME_RADIUS * 0.7,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceTint,
    },
    texts: { flex: 1 },
    title: { fontSize: textSize * 0.9, fontWeight: 'bold', color: theme.primary },
    subtitle: { marginTop: 2, fontSize: smallTextSize * 0.85, color: theme.textMuted },
    chip: {
      paddingHorizontal: widthPercentage(2.5),
      paddingVertical: heightPercentage(0.4),
      borderRadius: 100,
    },
    chipText: { fontSize: smallTextSize * 0.85 },
    payButton: {
      paddingHorizontal: widthPercentage(4),
      paddingVertical: heightPercentage(0.6),
      borderRadius: HOME_RADIUS * 0.5,
      backgroundColor: theme.secondary,
    },
    payText: { fontSize: smallTextSize * 0.9, color: theme.white },
  });

export default PendingRequests;
