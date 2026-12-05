import {Text, TextProps} from 'react-native';
import React from 'react';
import Style from '@/shared/ui/CustomText/CustomText.styles';
import Fonts from '@/shared/theme/typography';
import {CultureId, arCultureId} from '@/shared/config/env';
type PropsType = {
  AutoDirection?: boolean;
  capitalizeText?: boolean;
} & TextProps;

const CustomText = (props: PropsType) => {
  return (
    <Text
      {...props}
      style={[
        Style.customFont,
        CultureId === arCultureId
          ? {fontFamily: Fonts.Arabic, textAlign: 'right'}
          : {fontFamily: Fonts.primary},
        props.style,
        props.capitalizeText && {textTransform: 'capitalize'},
      ]}
      allowFontScaling={false}>
      {props.children}
    </Text>
  );
};

export default CustomText;
