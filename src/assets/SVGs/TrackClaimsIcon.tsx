import React from "react";
import Svg, { Path } from "react-native-svg";
import { Colors } from "@/shared/theme/colors";

export type PropsType = {
  size: number;
  color?: string;     // stroke color
  style?: object;
  strokeWidth?: number;
};

const TrackClaimsIcon = ({
  size,
  color = Colors.black,
  style,
  strokeWidth = 1.5,
}: PropsType) => {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={style}
      fill="none"
    >
      <Path
        d="M13 3H5V21H19V9M13 3H14L19 8V9M13 3V7C13 8 14 9 15 9H19"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default TrackClaimsIcon;
