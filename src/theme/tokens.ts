export type ThemeMode = 'system' | 'light' | 'dark';
export type ColorScheme = 'light' | 'dark';

export interface AppColors {
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  primaryDeep: string;
  glow: string;
  surfaceGlass: string;
  accent: string;
  accentSoft: string;
  secondary: string;
  background: string;
  backgroundAlt: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textInverse: string;
  onPrimary: string;
  onSecondary: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  error: string;
  errorSoft: string;
  overlay: string;
  shadow: string;
}

const shared = {
  primary: '#DE2F45',
  primaryStrong: '#B42335',
  primarySoft: '#FDECEF',
  primaryDeep: '#8E1626',
  glow: 'rgba(222, 47, 69, 0.16)',
  surfaceGlass: 'rgba(255, 255, 255, 0.72)',
  accent: '#F2762E',
  accentSoft: '#FFF0E8',
  success: '#16A34A',
  warning: '#D97706',
  error: '#DC2626',
} as const;

export const lightColors: AppColors = {
  ...shared,
  secondary: '#18243A',
  background: '#F3F5FA',
  backgroundAlt: '#E9EDF5',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  border: '#E1E7F0',
  borderStrong: '#C3CEDD',
  text: '#131C2E',
  textMuted: '#5B6B82',
  textInverse: '#FFFFFF',
  onPrimary: '#FFFFFF',
  onSecondary: '#FFFFFF',
  successSoft: '#E7F7ED',
  warningSoft: '#FFF3E0',
  errorSoft: '#FDECEC',
  overlay: 'rgba(16, 24, 40, 0.45)',
  shadow: 'rgba(24, 36, 58, 0.12)',
};

export const darkColors: AppColors = {
  ...shared,
  primary: '#EE4459',
  primaryStrong: '#FF8F9B',
  primarySoft: '#381A23',
  primaryDeep: '#6E1220',
  glow: 'rgba(238, 68, 89, 0.22)',
  surfaceGlass: 'rgba(27, 39, 64, 0.82)',
  accent: '#FF9E6B',
  accentSoft: '#38251B',
  secondary: '#E8EDF7',
  background: '#090E19',
  backgroundAlt: '#111A2C',
  surface: '#141E33',
  surfaceElevated: '#1C2947',
  border: '#263453',
  borderStrong: '#3A4C70',
  text: '#F5F7FC',
  textMuted: '#A9B6CB',
  textInverse: '#121826',
  onPrimary: '#FFFFFF',
  onSecondary: '#162033',
  success: '#4ADE80',
  successSoft: '#14301F',
  warning: '#FBBF24',
  warningSoft: '#33270F',
  error: '#F87171',
  errorSoft: '#37191D',
  overlay: 'rgba(0, 0, 0, 0.62)',
  shadow: 'rgba(0, 0, 0, 0.42)',
};

export function colorsForScheme(scheme: ColorScheme): AppColors {
  return scheme === 'dark' ? darkColors : lightColors;
}
