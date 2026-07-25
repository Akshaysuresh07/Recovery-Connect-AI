// ===========================================
// RecoveryConnect AI — Design Tokens
// ===========================================
// High-contrast dark theme optimized for:
// - Low-cognitive-load UI
// - WCAG AAA compliance (7:1 contrast ratio)
// - Giant touch targets for impaired motor function
// - Dual-persona color systems

export const Colors = {
  // ---- Individual Persona (Warm, calming greens) ----
  individual: {
    background: '#0A0A0F',
    surface: '#141420',
    surfaceElevated: '#1C1C2E',
    primary: '#81C784',        // Calming green
    primaryLight: '#A5D6A7',
    primaryDark: '#4CAF50',
    accent: '#E8F5E9',         // High-contrast text on dark
    text: '#F5F5F5',
    textSecondary: '#B0BEC5',
    emergency: '#FF5252',
    emergencyDark: '#D32F2F',
    warning: '#FFB74D',
    border: '#2A2A3E',
    inputBg: '#1A1A2E',
    messageBubbleUser: '#1B5E20',
    messageBubbleAssistant: '#1C1C2E',
  },

  // ---- Caregiver Persona (Professional blues) ----
  caregiver: {
    background: '#0F1419',
    surface: '#192028',
    surfaceElevated: '#212D3B',
    primary: '#64B5F6',        // Professional blue
    primaryLight: '#90CAF9',
    primaryDark: '#1E88E5',
    accent: '#E3F2FD',
    text: '#F5F5F5',
    textSecondary: '#90A4AE',
    emergency: '#FF5252',
    emergencyDark: '#D32F2F',
    warning: '#FFB74D',
    border: '#263238',
    inputBg: '#1A2530',
    messageBubbleUser: '#0D47A1',
    messageBubbleAssistant: '#192028',
  },

  // ---- Shared / System ----
  shared: {
    white: '#FFFFFF',
    black: '#000000',
    error: '#FF5252',
    success: '#66BB6A',
    overlay: 'rgba(0, 0, 0, 0.7)',
    crisisLow: '#66BB6A',
    crisisMedium: '#FFB74D',
    crisisHigh: '#FF7043',
    crisisCritical: '#FF5252',
  },
} as const;

export const Typography = {
  // Giant sizes for low-cognitive-load
  hero: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  h1: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 36,
  },
  h2: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
  },
  body: {
    fontSize: 18,
    fontWeight: '400' as const,
    lineHeight: 26,
  },
  bodyLarge: {
    fontSize: 20,
    fontWeight: '400' as const,
    lineHeight: 28,
  },
  caption: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  button: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
    letterSpacing: 0.5,
  },
  buttonLarge: {
    fontSize: 20,
    fontWeight: '700' as const,
    lineHeight: 28,
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  // Giant touch targets (WCAG: minimum 44px, we use 64px)
  touchTarget: 64,
  touchPadding: 16,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  }),
} as const;

/**
 * Get crisis level color based on 0-10 scale.
 */
export function getCrisisColor(level: number): string {
  if (level <= 3) return Colors.shared.crisisLow;
  if (level <= 5) return Colors.shared.crisisMedium;
  if (level <= 7) return Colors.shared.crisisHigh;
  return Colors.shared.crisisCritical;
}

export type PersonaType = 'individual' | 'caregiver';
