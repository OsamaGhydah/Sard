import { Platform, TextStyle } from 'react-native';

// SARD Editorial Library System, from design/…/sard_design_system.md.

export const lightColors = {
  primary: '#050E1C',
  onPrimary: '#FFFFFF',
  primaryContainer: '#1B2432',
  onPrimaryContainer: '#EBF1FF',
  secondary: '#9E421A',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#FFDBCE',
  onSecondaryContainer: '#370E00',
  tertiary: '#53452C',
  tertiaryContainer: '#F6DFBD',
  onTertiaryContainer: '#251A05',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#410002',
  success: '#2E6F40',
  warning: '#A66315',
  background: '#FDF9F3',
  surface: '#FDF9F3',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#F7F3ED',
  surfaceContainer: '#F1EDE7',
  surfaceContainerHigh: '#EBE8E2',
  surfaceContainerHighest: '#E6E2DC',
  onSurface: '#1C1C18',
  onSurfaceVariant: '#45474C',
  outline: '#75777C',
  outlineVariant: '#C5C6CC',
};

export const darkColors: typeof lightColors = {
  ...lightColors,
  primary: '#BEC7DA',
  onPrimary: '#131C2A',
  secondary: '#FFB599',
  onSecondary: '#370E00',
  background: '#141310',
  surface: '#141310',
  surfaceContainerLowest: '#0F0E0B',
  surfaceContainerLow: '#1C1C18',
  surfaceContainer: '#20201C',
  surfaceContainerHigh: '#2B2A26',
  surfaceContainerHighest: '#363531',
  onSurface: '#E6E2DC',
  onSurfaceVariant: '#C5C6CC',
  outline: '#8F9096',
  outlineVariant: '#45474C',
};

export const colors = lightColors;
export type Palette = typeof lightColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  section: 32,
  page: 20,
};

export const radius = {
  sm: 6,
  cover: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

// The design uses Crimson Pro (serif), Commissioner (sans) and Source Code Pro
// (mono). Until those font files are added to the project, the platform's own
// serif / sans / mono stand in. Change only these three names to swap fonts.
export const fonts = {
  serif: Platform.select({ ios: 'Georgia', default: 'serif' }) as string,
  sans: Platform.select({ ios: 'System', default: 'sans-serif' }) as string,
  sansMedium: Platform.select({ ios: 'System', default: 'sans-serif-medium' }) as string,
  mono: Platform.select({ ios: 'Menlo', default: 'monospace' }) as string,
};

const t = (
  fontFamily: string,
  fontSize: number,
  lineHeight: number,
  fontWeight: TextStyle['fontWeight'],
  letterSpacing = 0,
): TextStyle => ({ fontFamily, fontSize, lineHeight, fontWeight, letterSpacing });

export const type = {
  displayMobile: t(fonts.serif, 30, 36, '600', -0.25),
  headlineLgMobile: t(fonts.serif, 26, 32, '600', -0.2),
  headlineMd: t(fonts.serif, 22, 28, '600', -0.1),
  headlineSm: t(fonts.serif, 18, 24, '600'),
  titleLg: t(fonts.sans, 18, 24, '600'),
  titleMd: t(fonts.sans, 16, 22, '600'),
  titleSm: t(fonts.sans, 14, 20, '600', 0.1),
  bodyLg: t(fonts.serif, 19, 30, '400'),
  bodyMd: t(fonts.sans, 14, 21, '400', 0.1),
  bodySm: t(fonts.sans, 12, 18, '400', 0.2),
  labelLg: t(fonts.sansMedium, 14, 20, '500', 0.1),
  labelMd: t(fonts.sansMedium, 12, 16, '500', 0.3),
  labelSm: t(fonts.sansMedium, 11, 14, '500', 0.4),
  monoMd: { ...t(fonts.mono, 13, 18, '500'), fontVariant: ['tabular-nums'] } as TextStyle,
  monoSm: { ...t(fonts.mono, 11, 16, '500', 0.2), fontVariant: ['tabular-nums'] } as TextStyle,
};

export const coverShadow = {
  shadowColor: '#050E1C',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.14,
  shadowRadius: 12,
  elevation: 6,
};
