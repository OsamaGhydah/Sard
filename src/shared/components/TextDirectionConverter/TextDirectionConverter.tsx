

import {
  Text,
  TextProps
} from 'react-native';
import React from 'react';
import Fonts from '@/shared/theme/typography';
import { CultureId, arCultureId } from '@/shared/config/env';


export const TextDirectionConverter = (props: TextProps) => {
  return <Text {...props} style={[{ alignSelf: "flex-start" }, CultureId == arCultureId ? { fontFamily: Fonts.Arabic, lineHeight: 23 } : { fontFamily: Fonts.Arabic }, props.style]}
    allowFontScaling={false} >
    {props.children}
  </Text>;
};

function propsChange(prevProp: any, nextProp: any) {
  return false;
}

React.memo(TextDirectionConverter, propsChange);
