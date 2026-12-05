import Svg, { Path } from 'react-native-svg';

export type PropsType = {
  size: number;
  color: string;
  style?: object;
};

const CircleInfoOutlinedIcon = (props: PropsType) => {
  return (
    <Svg
      height={props.size}
      width={props.size}
      viewBox="0 0 512 512"
      style={props.style}
    >
      {/* Circle outline */}
      <Path
        d="M256 8C119 8 8 119 8 256s111 248 248 248 248-111 248-248S393 8 256 8z"
        fill="none"
        stroke={props.color}
        strokeWidth={32}
      />

      {/* Info 'i' */}
      <Path
        d="M256 224v128M256 160h.01"
        fill="none"
        stroke={props.color}
        strokeWidth={32}
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default CircleInfoOutlinedIcon;
