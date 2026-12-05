import React, { useMemo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import BrandIcon, { BrandIconName } from '@/assets/SVGs/brand/BrandIcon';
import useColors from '@/shared/hooks/useColors';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { createStyles } from '@/features/home/components/FICProductCard/FICProductCard.styles';

export type PropsType = {
  productName: string;
  productIcon: BrandIconName;
  onPress: () => void;
};

// "Our products" tile: icon on a tinted square + name.
export default function FICProductCard({
  productName,
  productIcon,
  onPress,
}: PropsType) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <TouchableOpacity onPress={onPress} style={styles.card} accessibilityRole="button">
      <View style={styles.iconTile}>
        <BrandIcon name={productIcon} size={19} color={Colors.primary} />
      </View>
      <TranslatedText style={styles.title} numberOfLines={2}>
        {productName}
      </TranslatedText>
    </TouchableOpacity>
  );
}
