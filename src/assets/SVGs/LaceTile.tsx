import Svg, { G, Path } from 'react-native-svg';

export type PropsType = {
  size: number;
  color: string;
  style?: object;
};

// Repeat tile of the lace pattern (asset pack: chaabi-lace-tile-112.svg).
// Lay it out in a grid for a patterned surface.
const LaceTile = (props: PropsType) => {
  return (
    <Svg
      width={props.size}
      height={props.size}
      viewBox="0 0 112 112"
      fill="none"
      style={props.style}
    >
      <G stroke={props.color} strokeWidth={0.8} strokeLinejoin="miter">
        <Path d="m56 9 10 20 22-5-5 22 20 10-20 10 5 22-22-5-10 20-10-20-22 5 5-22L9 56l20-10-5-22 22 5Z" />
        <Path
          d="m56 20 8 17 16-5-5 16 17 8-17 8 5 16-16-5-8 17-8-17-16 5 5-16-17-8 17-8-5-16 16 5Z"
          opacity={0.5}
        />
        <Path
          d="M0 0 9 9M112 0l-9 9M0 112l9-9m103 9-9-9M56 0v9m0 94v9M0 56h9m94 0h9"
          opacity={0.45}
        />
      </G>
    </Svg>
  );
};

export default LaceTile;
