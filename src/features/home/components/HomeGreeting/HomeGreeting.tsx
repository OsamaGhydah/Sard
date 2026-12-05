import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { mainpadding, smallTextSize, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { rowDir, textAlign } from '../homeStyles';

type Props = {
  fullName: string;
  onPress: () => void;
};

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(p => p[0])
    .join('.');

const greetingKey = () =>
  new Date().getHours() < 12 ? 'Good morning' : 'Good evening';

// Avatar + "Good evening, <name>" under the header (logged-in customers).
const HomeGreeting = ({ fullName, onPress }: Props) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <TouchableOpacity style={[styles.row, rowDir(isRTL)]} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials(fullName)}</Text>
      </View>
      <View style={styles.texts}>
        <TranslatedText style={[styles.greeting, textAlign(isRTL)]}>
          {greetingKey()}
        </TranslatedText>
        <Text style={[styles.name, textAlign(isRTL)]} numberOfLines={1}>
          {fullName}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const createStyles = (theme: any) =>
  StyleSheet.create({
    row: {
      alignItems: 'center',
      gap: widthPercentage(3),
      paddingHorizontal: mainpadding,
      marginTop: heightPercentage(0.5),
    },
    avatar: {
      width: widthPercentage(12),
      height: widthPercentage(12),
      borderRadius: 100,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.primary,
    },
    avatarText: { color: theme.white, fontSize: textSize, fontWeight: 'bold' },
    texts: { flex: 1 },
    greeting: { fontSize: smallTextSize * 0.95, color: theme.textMuted },
    name: { fontSize: textSize * 1.25, fontWeight: 'bold', color: theme.primary },
  });

export default HomeGreeting;
