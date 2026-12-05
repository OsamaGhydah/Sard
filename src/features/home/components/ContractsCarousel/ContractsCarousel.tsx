import React, { useMemo, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { mainpadding, smallTextSize, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { HomeContract } from '@/features/home/hooks/useHomeData';
import { HOME_RADIUS, HOME_TILE, rowDir, textAlign } from '../homeStyles';

export type ContractAction = 'claim' | 'endorsement' | 'certificate';

type Props = {
  contracts: HomeContract[];
  onAction: (contract: HomeContract, action: ContractAction) => void;
};

// One page per card, full screen width; the card sits inside it with the
// page padding, so paging stops exactly on a card and the next one never peeks.
const PAGE_WIDTH = widthPercentage(100);
const CARD_WIDTH = PAGE_WIDTH - mainpadding * 2;

const KIND_ICON: Record<HomeContract['kind'], BrandIconName> = {
  motor: 'car',
  travel: 'plane',
  medical: 'stethoscope',
};

const ACTIONS: { key: ContractAction; icon: BrandIconName; label: string }[] = [
  { key: 'claim', icon: 'accident', label: 'Claim' },
  { key: 'endorsement', icon: 'endorsement', label: 'Endorsement' },
  { key: 'certificate', icon: 'certificate', label: 'Certificate' },
];

// "My contracts": swipeable navy cards with quick actions + page dots.
const ContractsCarousel = ({ contracts, onAction }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const [index, setIndex] = useState(0);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / PAGE_WIDTH);
    if (i !== index) setIndex(i);
  };

  const renderCard = ({ item }: { item: HomeContract }) => (
    <View style={styles.page}>
    <View style={styles.card}>
      <View style={[styles.cardTop, rowDir(isRTL)]}>
        <View style={styles.kindTile}>
          <BrandIcon name={KIND_ICON[item.kind]} size={22} color={Colors.white} />
        </View>
        <View style={styles.cardTitleBox}>
          <TranslatedText style={[styles.cardTitle, textAlign(isRTL)]}>
            {item.title}
          </TranslatedText>
          <TranslatedText style={[styles.cardSubtitle, textAlign(isRTL)]}>
            {item.subtitle}
          </TranslatedText>
        </View>
        <View
          style={[
            styles.statusChip,
            item.status !== 'active' && styles.statusChipOff,
          ]}
        >
          <TranslatedText style={styles.statusText}>
            {item.status === 'active' ? 'Active' : 'Expired'}
          </TranslatedText>
        </View>
      </View>

      <View style={[styles.metaRow, rowDir(isRTL)]}>
        <Text style={styles.meta}>{item.policyNo}</Text>
        <Text style={styles.meta}>
          <TranslatedText style={styles.meta}>Expires</TranslatedText>
          {` ${item.expiryDate}`}
        </Text>
      </View>

      <View style={[styles.actions, rowDir(isRTL)]}>
        {ACTIONS.map(a => (
          <TouchableOpacity
            key={a.key}
            style={styles.actionButton}
            onPress={() => onAction(item, a.key)}
            accessibilityRole="button"
          >
            <BrandIcon name={a.icon} size={20} color={Colors.white} />
            <TranslatedText style={styles.actionText}>{a.label}</TranslatedText>
          </TouchableOpacity>
        ))}
      </View>
    </View>
    </View>
  );

  return (
    <View>
      <FlatList
        data={contracts}
        keyExtractor={c => c.id}
        renderItem={renderCard}
        horizontal
        inverted={isRTL}
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        getItemLayout={(_, i) => ({
          length: PAGE_WIDTH,
          offset: PAGE_WIDTH * i,
          index: i,
        })}
        onScroll={onScroll}
        scrollEventThrottle={16}
      />
      {contracts.length > 1 && (
        <View style={[styles.dots, rowDir(isRTL)]}>
          {contracts.map((c, i) => (
            <View key={c.id} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    page: { width: PAGE_WIDTH, paddingHorizontal: mainpadding },
    card: {
      width: CARD_WIDTH,
      padding: widthPercentage(4),
      borderRadius: HOME_RADIUS,
      backgroundColor: theme.primary,
    },
    cardTop: { alignItems: 'center', gap: widthPercentage(3) },
    kindTile: {
      width: HOME_TILE,
      height: HOME_TILE,
      borderRadius: HOME_RADIUS * 0.7,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255,255,255,0.12)',
    },
    cardTitleBox: { flex: 1 },
    cardTitle: { fontSize: textSize * 1.05, fontWeight: 'bold', color: theme.white },
    cardSubtitle: {
      marginTop: 2,
      fontSize: smallTextSize * 0.9,
      color: 'rgba(255,255,255,0.7)',
    },
    statusChip: {
      paddingHorizontal: widthPercentage(2.5),
      paddingVertical: heightPercentage(0.4),
      borderRadius: 100,
      backgroundColor: theme.success,
    },
    statusChipOff: { backgroundColor: theme.textMuted },
    statusText: { fontSize: smallTextSize * 0.85, color: theme.white },
    metaRow: {
      justifyContent: 'space-between',
      marginTop: heightPercentage(1.8),
    },
    meta: { fontSize: smallTextSize * 0.9, color: 'rgba(255,255,255,0.75)' },
    actions: { gap: widthPercentage(2), marginTop: heightPercentage(1.2) },
    actionButton: {
      flex: 1,
      alignItems: 'center',
      gap: heightPercentage(0.5),
      paddingVertical: heightPercentage(1),
      borderRadius: HOME_RADIUS * 0.6,
      backgroundColor: 'rgba(255,255,255,0.1)',
    },
    actionText: { fontSize: smallTextSize * 0.9, color: theme.white },
    dots: {
      justifyContent: 'center',
      gap: widthPercentage(1.2),
      marginTop: heightPercentage(1.2),
    },
    dot: {
      width: widthPercentage(1.6),
      height: widthPercentage(1.6),
      borderRadius: 100,
      backgroundColor: '#D5DCE4',
    },
    dotActive: { width: widthPercentage(4.5), backgroundColor: theme.primary },
  });

export default ContractsCarousel;
