import React from 'react';
import Svg, { Path, Rect, Polygon } from 'react-native-svg';
import { Colors } from '@/shared/theme/colors';

export type PropsType = {
  size: number;
  color?: string;
  style?: object;
};

const QuoteRetrievalIcon = ({
  size,
  color = Colors.black,
  style,
}: PropsType) => {
  return (
    <Svg
      width={size}
      height={size}
      style={style}
      viewBox="0 0 512 512"
      fill="none"
    >
      <Path
        d="M398.614,0H171.32L44.153,127.159v320.706h354.462V0z M369.217,418.459H73.559v-274.14H188.48V29.398h180.737V418.459z"
        fill={color}
      />
      <Rect
        x="135.128"
        y="208.252"
        width="172.503"
        height="22.652"
        fill={color}
      />
      <Rect
        x="135.128"
        y="270.111"
        width="172.503"
        height="22.652"
        fill={color}
      />
      <Rect
        x="135.128"
        y="331.97"
        width="172.503"
        height="22.652"
        fill={color}
      />
      <Rect
        x="232.054"
        y="95.703"
        width="75.577"
        height="72.474"
        fill={color}
      />
      <Polygon
        points="412.549,64.134 412.549,93.532 438.449,93.532 438.449,482.594 142.791,482.594 142.791,461.8 113.386,461.8 113.386,512 467.847,512 467.847,64.134"
        fill={color}
      />
    </Svg>
  );
};

export default QuoteRetrievalIcon;
