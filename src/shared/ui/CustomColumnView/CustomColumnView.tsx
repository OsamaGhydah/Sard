import React from 'react';
import { View,ViewProps } from 'react-native';
import Style from '@/shared/ui/CustomColumnView/CustomColumnView.styles';
import useRTLDirection from '@/shared/hooks/useRTL';

type CustomViewProps = ViewProps & {
  isRTL?: boolean;
};

const CustomColumnView = ({ isRTL, style, children, ...rest }: CustomViewProps) => {

  const layoutDirection = useRTLDirection(isRTL);

  return (


    <View
      style={[
        Style.base,
        layoutDirection ? Style.rtl : Style.ltr,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>


  );
};

export default CustomColumnView;
