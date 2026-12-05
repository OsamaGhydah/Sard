import * as React from 'react';
import Svg, { Path, SvgProps } from 'react-native-svg';

type Props = SvgProps & {
  size?: number | string;
  color?: string;
};

const PersonalAccidentIcon = ({ size = 24, color = '#FFFFFF', ...rest }: Props) => (
  <Svg
    width={size}
    height={size}
    fill="none"
    viewBox="0 0 24 24"
    {...rest}>
    {/* Shield */}
    <Path
      fill={color}
      d="M12 1.5 4 4.2v6.1c0 5 3.4 9.7 8 11.2 4.6-1.5 8-6.2 8-11.2V4.2L12 1.5Z"
      opacity={0.25}
    />
    {/* Person inside shield */}
    <Path
      fill={color}
      d="M12 6.4a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6Zm0 5.6c2.5 0 4.6 1.4 4.6 3.1 0 .6-.5 1.1-1.1 1.1H8.5c-.6 0-1.1-.5-1.1-1.1 0-1.7 2.1-3.1 4.6-3.1Z"
    />
    {/* Shield outline */}
    <Path
      stroke={color}
      strokeWidth={1.4}
      strokeLinejoin="round"
      d="M12 1.5 4 4.2v6.1c0 5 3.4 9.7 8 11.2 4.6-1.5 8-6.2 8-11.2V4.2L12 1.5Z"
    />
  </Svg>
);

export default React.memo(PersonalAccidentIcon);
