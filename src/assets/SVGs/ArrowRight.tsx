import Svg, { Path } from 'react-native-svg';

export type PropsType = {
  size: number;
  color: string;
  style?: object;
};

const ArrowRight = (props: PropsType) => {
  return (
    <Svg
      height={props.size}
      fontSize={props.size}
      width={props.size}
      style={props.style}
      viewBox="0 0 448 512"
    >
      <Path
        fill={props.color}
        d="M438.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L338.8 288 32 288c-17.7 0-32-14.3-32-32s14.3-32 32-32l306.7 0L214.6 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z"
      />
    </Svg>
  );
};

export default ArrowRight;
