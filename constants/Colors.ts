/**
 * KumbhSevak Design System — Cultural Heritage Theme
 * Inspired by Nashik's spiritual heritage.
 */

export const Colors = {
  // Core brand
  primary: '#8B2500',
  primaryLight: '#B53A1A',
  primaryDark: '#5C1800',
  secondary: '#D4761A',
  secondaryLight: '#F0A050',
  accent: '#C9A227',
  accentLight: '#E8C84A',

  // Backgrounds
  background: '#FDF6EC',
  backgroundAlt: '#FFF8F0',
  surface: '#FFFFFF',
  surfaceWarm: '#FEF3E8',
  surfaceAlt: '#FEF3E8',
  surfaceBorder: '#F0E6D3',

  // Dark (command center)
  dark: '#1C1208',
  darkSurface: '#2A1C0E',
  darkCard: '#341F0F',
  darkBorder: '#4A2E18',
  darkMuted: '#7A5C3A',

  // Text
  textPrimary: '#1C0A00',
  textSecondary: '#5C3A1A',
  textMuted: '#9C7A55',
  textOnDark: '#FDF6EC',
  textOnPrimary: '#FFFFFF',
  textOnSecondary: '#FFFFFF',
  textGold: '#C9A227',

  // Status
  success: '#1E6B3C',
  successLight: '#E8F5EE',
  successBg: '#D4EDDA',
  warning: '#B85C00',
  warningLight: '#FFF3E0',
  warningBg: '#FFE0B2',
  error: '#CC1A1A',
  errorLight: '#FFE8E8',
  info: '#1A4A7A',
  infoLight: '#E8F0FB',

  // Emergency
  emergency: '#CC1A1A',
  emergencyDark: '#8B0000',
  emergencyLight: '#FFE8E8',

  // Borders
  border: '#E8D5BC',
  borderStrong: '#C4A882',

  // Sidebar
  sidebarBg: '#6B1A00',
  sidebarActive: '#8B2500',
  sidebarHover: '#7A1E00',
  sidebarText: '#FFE8D0',
  sidebarTextMuted: '#D4A882',
  sidebarIcon: '#F0C070',

  // Map zones
  zoneRamkund: '#C0392B',
  zonePanchavati: '#E67E22',
  zoneTapovan: '#27AE60',
  zoneTrimbak: '#8E44AD',
  zoneMedical: '#2980B9',
};

export const Typography = {
  fontSizeXS: 11,
  fontSizeSM: 13,
  fontSizeMD: 15,
  fontSizeLG: 17,
  fontSizeXL: 20,
  fontSize2XL: 24,
  fontSize3XL: 30,
  fontSize4XL: 38,

  fontWeightNormal: '400' as const,
  fontWeightMedium: '500' as const,
  fontWeightSemibold: '600' as const,
  fontWeightBold: '700' as const,
  fontWeightExtraBold: '800' as const,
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
  '2xl': 28,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#5C1800',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#5C1800',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#5C1800',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  card: {
    shadowColor: '#8B2500',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
};
