import * as React from 'react';
import Svg, { Rect, SvgProps } from 'react-native-svg';

type Props = SvgProps & {
  size?: number | string;
  color?: string;
};

/** Capsule + medical cross — pharmacy / treatment; distinct from MedicalIcon & heart-pulse */
const MednetIcon = ({ size = 24, color = '#0F1729', ...rest }: Props) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" {...rest}>
    <Rect x={17} y={9} width={14} height={4} rx={1.5} fill={color} />
    <Rect x={22} y={4} width={4} height={14} rx={1.5} fill={color} />
    <Rect x={8} y={26} width={32} height={16} rx={8} fill={color} />
  </Svg>
);

export default React.memo(MednetIcon);
