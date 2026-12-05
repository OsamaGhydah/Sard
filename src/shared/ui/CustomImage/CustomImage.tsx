import React, { useState } from 'react';
import { Image, ImageProps, StyleSheet, View, ActivityIndicator } from 'react-native';
import Style from '@/shared/ui/CustomImage/CustomImage.styles';

type CustomImageProps = ImageProps & {
  placeholderColor?: string; 
  fallbackSource?: any; 
};

  const CustomImage = ({source,
    fallbackSource,
    placeholderColor = '#e0e0e0',
    style,
    ...rest }: CustomImageProps) => {

  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  return (
    <View style={[Style.container, style,{borderWidth:0}]}>
      {isLoading && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: placeholderColor }]}>
          <ActivityIndicator size="small" color="#888" style={Style.loader} />
        </View>
      )}
      <Image
        source={hasError ? fallbackSource : source}
        style={[StyleSheet.absoluteFill, style]}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
        {...rest}
      />
    </View>
  );
};


export default CustomImage;
