import {
  View,
  I18nManager,
} from 'react-native';
import React from 'react';
import styles from '@/shared/components/DirectionConverter/DirectionConverter.styles';

export type PropsType = {
  children?: any;
  style?: any;
};

export const DirectionConverter = (props: PropsType) => {
  return <View style={I18nManager.isRTL ? styles.rtlDirection : styles.ltrDirection}>
    {props.children}
  </View>;
};
