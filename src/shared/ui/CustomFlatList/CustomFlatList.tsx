import useRTLDirection from "@/shared/hooks/useRTL";
import React from "react";
import { FlatList, FlatListProps } from "react-native";

interface CustomFlatListProps<T> extends FlatListProps<T> {
  isRTL?: boolean; // Add a custom prop to control RTL behavior
  ref?: any;
  contentContainerStyle?: any;
  horizontal?: any
}

function CustomFlatList<T>({
  horizontal,
  contentContainerStyle,
  ref,
  isRTL,
  ...restProps // Spread the other FlatList props
}: CustomFlatListProps<T>) {


  const layoutDirection = useRTLDirection(); 
  return (
    <FlatList
      horizontal={horizontal}
      contentContainerStyle={[{
        ...contentContainerStyle,
      },
      horizontal && { flexDirection: layoutDirection ? 'row' : 'row-reverse' },
      ]}
      // inverted={layoutDirection} // Flip the layout direction based on isRTL
      {...restProps}
      ref={ref} // Pass all other props
    />
  );
}

export default CustomFlatList;
