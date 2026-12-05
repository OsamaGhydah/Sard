import React, { Image, StyleSheet, View } from 'react-native';
import { useMemo } from 'react';
import { createStyles } from '@/shared/components/SlideItem/SlideItem.styles';
import useColors from '@/shared/hooks/useColors';
import { BaseUrlSecondary } from '@/shared/config/env';

export type PropsType = {
  item: any;
  Colors?: any;
  width?: any;
  height?: any;
};

export default function SlideItem(props: PropsType) {
  const Colors = useColors();
  const styles = useMemo(
    () => createStyles(props.Colors ?? Colors, props.width,
      props.height),
    [Colors, props.Colors],
  );

  return (
    <View style={styles.container}>
      <Image
        style={[styles.imageStyle, StyleSheet.absoluteFill]}
        resizeMode="cover"
        // source={require("@/assets/images/Banner_Img.png")}
        source={{uri: BaseUrlSecondary + props?.item?.url}}
      />
    </View>
  );
}
