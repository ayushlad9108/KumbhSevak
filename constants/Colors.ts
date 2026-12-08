/**
 * KumbhSevak Design System — Colour Palette
 * Inspired by Nashik's spiritual and cultural heritage.
 */

export const Colors = {
  // Primary palette
  primary: '#8B321F',       // Deep temple maroon
  secondary: '#D97732',     // Saffron
  accent: '#D2AC60',        // Antique gold
  background: '#F8F3E9',    // Warm ivory
  surface: '#FFFFFF',
  surfaceAlt: '#FDF8EF',    // Slightly warmer surface

  // Dark surfaces
  dark: '#243A35',          // Deep forest green
  darkAlt: '#1A2A26',

  // Emergency
  emergency: '#CC1A1A',
  emergencyLight: '#FFE5E5',

  // Status colours
  success: '#2D7A4F',
  successLight: '#E6F5ED',
  warning: '#B85C00',
  warningLight: '#FFF3E0',
  info: '#1A5276',
  infoLight: '#EBF5FB',
  error: '#CC1A1A',
  errorLight: '#FFE5E5',

  // Text
  textPrimary: '#1C1008',
  textSecondary: '#5C4A35',
  textMuted: '#9E8C77',
  textOnDark: '#F8F3E9',
  textOnPrimary: '#FFFFFF',
  textOnSecondary: '#FFFFFF',

  // Borders
  border: '#E8DFD0',
  borderStrong: '#C9B99A',

  // Verification states
  verified: '#2D7A4F',
  pending: '#B85C00',
  rejected: '#CC1A1A',
  unverified: '#9E8C77',

  // Map / GIS
  mapPrimary: '#8B321F',
  mapSecondary: '#D97732',
  mapAccent: '#D2AC60',
  mapDanger: '#CC1A1A',
  mapSuccess: '#2D7A4F',

  // Role badge colours
  volunteer: '#1A5276',
  leader: '#4A235A',
  zonal: '#8B321F',
};

export const Typography = {
  fontSizeXS: 11,
  fontSizeSM: 13,
  fontSizeMD: 15,
  fontSizeLG: 17,
  fontSizeXL: 20,
  fontSize2XL: 24,
  fontSize3XL: 30,
  fontSize4XL: 36,

  fontWeightNormal: '400' as const,
  fontWeightMedium: '500' as const,
  fontWeightSemibold: '600' as const,
  fontWeightBold: '700' as const,
  fontWeightExtraBold: '800' as const,

  lineHeightTight: 1.2,
  lineHeightNormal: 1.5,
  lineHeightRelaxed: 1.75,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
};

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#1C1008',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#1C1008',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#1C1008',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 8,
  },
};
