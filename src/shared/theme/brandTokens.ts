// Chaabi Assurance design tokens, from the mobile asset pack (tokens/tokens.json).
// Source of truth for brand values: update here, not in colors.ts.

export const brandColors = {
  navy: '#1B3A57',
  headerNavy: '#00457A',
  brandBlue: '#1E72B7', // "primary" in tokens.json
  accentLight: '#5AA8E6',
  surfaceTint: '#EEF5FC',
  background: '#F6F8FA',

  success: '#1D9E75',
  successDark: '#0F6E56',
  warning: '#8A5A17',
  warningBg: '#FFF3DF',
  // "danger" in tokens.json; renamed because Colors.danger already exists.
  error: '#C8392F',
  errorDark: '#A32D2D',

  textPrimary: '#1B2A39',
  textSecondary: '#6F8193',
  iconInactive: '#8A9AAB',

  bankily: '#E8833A',

  // Bottom navigation (floating pill).
  navBackground: '#1B3A57',
  navActive: '#FFFFFF',
  navInactive: '#8A9AAB',

  // Lace motif (asset pack fill).
  lace: '#265281',
} as const;

export const brandIconSpec = {
  size: 24,
  strokeWidth: 1.8,
} as const;

// Reference frame the designs are drawn on (iPhone 16).
export const designFrame = {
  width: 393,
  height: 852,
} as const;
