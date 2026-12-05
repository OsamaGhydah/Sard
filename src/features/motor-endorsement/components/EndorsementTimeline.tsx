// Request progress: submitted → underwriting → your approval → payment/refund → issued.
import React from 'react';
import { Text, View } from 'react-native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { useIssuanceStyles } from '@/features/motor-issuance';
import { Endorsement } from '../types';

const EndorsementTimeline = ({ e }: { e: Endorsement }) => {
  const { Colors, styles, row, align } = useIssuanceStyles();
  const refund = (e.finalAmount ?? e.estimate) < 0;
  const reached = {
    calculating: 1,
    underwriting: 1,
    awaiting_approval: 2,
    issued: 5,
    rejected: 2,
    cancelled: 1,
  }[e.status];
  const items = [
    { title: 'Request sent', sub: e.submittedAt, raw: true },
    { title: 'Underwriting review and recalculation', sub: e.decidedAt ?? 'Within 1 – 2 working days', raw: !!e.decidedAt },
    { title: 'Your approval of the final premium', sub: e.status === 'awaiting_approval' ? 'Waiting for you' : undefined },
    { title: refund ? 'Refund via Bankily' : 'Payment via Bankily' },
    { title: 'Endorsement issued' },
  ];
  return (
    <View>
      {items.map((t, i) => {
        const done = i < reached;
        const active = i === reached;
        return (
          <View key={t.title} style={[row, styles.tlRow]}>
            <View style={styles.tlRail}>
              <View style={[styles.tlDot, done && styles.tlDotDone, active && styles.tlDotActive]}>
                {done ? (
                  <BrandIcon name="check" size={12} color={Colors.white} />
                ) : active ? (
                  <BrandIcon name="clock" size={12} color={Colors.secondary} />
                ) : null}
              </View>
              {i < items.length - 1 && <View style={[styles.tlLine, done && styles.tlLineDone]} />}
            </View>
            <View style={[styles.flex1, { paddingBottom: 12 }]}>
              <TranslatedText style={[styles.tlTitle, align, !done && !active && styles.tlTitleMuted]}>{t.title}</TranslatedText>
              {!!t.sub &&
                (t.raw ? (
                  <Text style={[styles.tlSub, align]}>{t.sub}</Text>
                ) : (
                  <TranslatedText style={[styles.tlSub, align, active && styles.tlSubActive]}>{t.sub}</TranslatedText>
                ))}
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default EndorsementTimeline;
