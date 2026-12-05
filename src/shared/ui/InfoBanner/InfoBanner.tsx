import { View } from 'react-native';
import React from 'react';
import { createStyles } from '@/shared/ui/InfoBanner/InfoBanner.styles';
import { Colors } from '@/shared/theme/colors';
import { widthPercentage } from '@/shared/utils/dimensions';
import CircleInfoOutlinedIcon from '@/assets/SVGs/CircleInfoOutlined';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import CustomRowView from '@/shared/ui/CustomRowView/CustomRowView';

interface BannerProps {
  description: string;
}

const styles = createStyles(Colors);

const InfoBanner = (bannerProps: BannerProps) => {
  return (
    <CustomRowView style={styles.container}>
      <View style={styles.icon}>
        <CircleInfoOutlinedIcon color="#1CB3F7" size={widthPercentage(6)} />
      </View>

      <View style={styles.textContainer}>
        <TranslatedText>{bannerProps.description}</TranslatedText>
      </View>
    </CustomRowView>
  );
};

export default InfoBanner;
