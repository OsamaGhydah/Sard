import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { darkColors, lightColors } from './theme';

// The SARD mark: an open book with a bookmark ribbon, drawn in a 100x100 box.
// The app icons and native splash PNGs are generated from these same numbers
// (see design/icon), so the native splash and this component line up exactly.
export const MARK_PATHS = {
  leftPage: 'M47 30 C38 23 25 22 14 25 L14 73 C25 70 38 71 47 78 Z',
  rightPage: 'M53 30 C62 23 75 22 86 25 L86 73 C75 70 62 71 53 78 Z',
  ribbon: 'M66 22 L66 46 L70 42 L74 46 L74 22 Z',
};

export const MARK_COLORS = {
  page: lightColors.surface,
  ribbon: darkColors.secondary,
  background: lightColors.primaryContainer,
};

type Part = 'all' | 'leftPage' | 'rightPage' | 'ribbon';

const BookMark = ({
  size,
  part = 'all',
  pageColor = MARK_COLORS.page,
  ribbonColor = MARK_COLORS.ribbon,
}: {
  size: number;
  part?: Part;
  pageColor?: string;
  ribbonColor?: string;
}) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    {(part === 'all' || part === 'leftPage') && <Path d={MARK_PATHS.leftPage} fill={pageColor} />}
    {(part === 'all' || part === 'rightPage') && <Path d={MARK_PATHS.rightPage} fill={pageColor} />}
    {(part === 'all' || part === 'ribbon') && <Path d={MARK_PATHS.ribbon} fill={ribbonColor} />}
  </Svg>
);

export default BookMark;
