import React from 'react';
import { SvgXml } from 'react-native-svg';
import useRTLDirection from '@/shared/hooks/useRTL';
import { brandIcons } from './brandIcons';
import { brandIconsExtra } from './brandIconsExtra';

const allIcons = { ...brandIcons, ...brandIconsExtra };
export type BrandIconName = keyof typeof allIcons;

export type PropsType = {
  name: BrandIconName;
  size: number;
  color: string;
  style?: object;
};

// Per the asset pack: only directional icons are mirrored in Arabic.
const MIRRORED_IN_RTL: BrandIconName[] = [
  'chevron_left',
  'chevron_right',
  'login',
  'logout',
  'share',
];

const BrandIcon = ({ name, size, color, style }: PropsType) => {
  const isRTL = useRTLDirection();
  const mirror = isRTL && MIRRORED_IN_RTL.includes(name);

  return (
    <SvgXml
      xml={allIcons[name]}
      width={size}
      height={size}
      color={color}
      style={[style, mirror && { transform: [{ scaleX: -1 }] }]}
    />
  );
};

export default BrandIcon;
