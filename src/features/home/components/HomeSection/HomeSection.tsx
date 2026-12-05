import React, { useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { mainpadding, smallTextSize, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage } from '@/shared/utils/dimensions';
import { rowDir } from '../homeStyles';

type Props = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children: React.ReactNode;
  // Children handle their own horizontal padding (e.g. a carousel).
  fullBleed?: boolean;
};

// Section title (+ optional "View all" link) and its content.
const HomeSection = ({ title, actionLabel, onAction, children, fullBleed }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <View style={styles.section}>
      <View style={[styles.header, rowDir(isRTL)]}>
        <TranslatedText style={styles.title}>{title}</TranslatedText>
        {!!actionLabel && onAction && (
          <TouchableOpacity onPress={onAction} hitSlop={8}>
            <TranslatedText style={styles.action}>{actionLabel}</TranslatedText>
          </TouchableOpacity>
        )}
      </View>
      <View style={fullBleed ? undefined : styles.body}>{children}</View>
    </View>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    section: { marginTop: heightPercentage(2.2) },
    header: {
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: mainpadding,
      marginBottom: heightPercentage(1),
    },
    title: { fontSize: textSize * 0.95, fontWeight: '600', color: theme.primary },
    action: { fontSize: smallTextSize * 0.9, color: theme.secondary },
    body: { paddingHorizontal: mainpadding },
  });

export default HomeSection;
