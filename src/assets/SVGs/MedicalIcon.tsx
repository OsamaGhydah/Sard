// LoginIcon.tsx
import * as React from 'react';
import Svg, { Path, SvgProps } from 'react-native-svg';

type Props = SvgProps & {
  size?: number | string;
  color?: string;
};

const MedicalIcon = ({ size = 24, color = '#0F1729', ...rest }: Props) => (
   <Svg
    width={size}
    height={size}
    fill="none"
    viewBox="0 0 640 512"
    {...rest}>
    <Path fill={color} d="M64 96c0-35.3 28.7-64 64-64h384c35.3 0 64 28.7 64 64v240h-64V96H128v240H64V96zM0 403.2C0 392.6 8.6 384 19.2 384h601.6c10.6 0 19.2 8.6 19.2 19.2 0 42.4-34.4 76.8-76.8 76.8H76.8C34.4 480 0 445.6 0 403.2zM288 160c0-8.8 7.2-16 16-16h32c8.8 0 16 7.2 16 16v40h40c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16h-40v40c0 8.8-7.2 16-16 16h-32c-8.8 0-16-7.2-16-16v-40h-40c-8.8 0-16-7.2-16-16v-32c0-8.8 7.2-16 16-16h40v-40z" />
  </Svg>
);

export default React.memo(MedicalIcon);
