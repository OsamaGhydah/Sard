import React, { useContext } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContext } from '@react-navigation/native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandColors } from '@/shared/theme/brandTokens';
import { widthPercentage } from '@/shared/utils/dimensions';
import Header from '@/shared/ui/Header/Header';

export type PropsType = {
  title: string;
  // Default: go back.
  onBack?: () => void;
  // Actions side. Default: language switch.
  actions?: React.ReactNode;
};

// White page header (design): grey square back button + bold title, the
// language switch on the other side, hairline under it. The white also
// covers the status bar area. Pass it to CustomLayout through `Header`:
//   <CustomLayout Header={<PageHeader title="Personal information" />}>
const PageHeader = ({ title, onBack, actions }: PropsType) => {
  const isRTL = useRTLDirection();
  const { top } = useSafeAreaInsets();
  const navigation = useContext(NavigationContext);
  const back = onBack ?? (navigation?.canGoBack() ? () => navigation.goBack() : undefined);

  const brandSide = (
    <View style={[styles.titleRow, isRTL ? styles.rowRtl : styles.rowLtr]}>
      {back && (
        <TouchableOpacity
          style={styles.back}
          onPress={back}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <BrandIcon name="chevron_left" size={widthPercentage(5)} color={brandColors.textPrimary} />
        </TouchableOpacity>
      )}
      <TranslatedText style={styles.title} numberOfLines={1}>
        {title}
      </TranslatedText>
    </View>
  );

  return (
    <View style={[styles.header, { marginTop: -top, paddingTop: top }]}>
      <Header rightComponent={brandSide} leftComponent={actions} />
    </View>
  );
};

const BACK = widthPercentage(10.5);

const styles = StyleSheet.create({
  header: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E3E8EE' },
  titleRow: { alignItems: 'center', gap: widthPercentage(3) },
  rowRtl: { flexDirection: 'row-reverse' },
  rowLtr: { flexDirection: 'row' },
  back: {
    width: BACK,
    height: BACK,
    borderRadius: widthPercentage(3),
    backgroundColor: '#EEF1F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flexShrink: 1,
    color: brandColors.textPrimary,
    fontSize: widthPercentage(4.6),
    fontWeight: '700',
  },
});

export default PageHeader;
