export type ThemeMode = 'system' | 'light' | 'dark';
export type ColorScheme = 'light' | 'dark';

export interface AppColors {
  primary: string;
  primaryStrong: string;
  primarySoft: string;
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
  primary: '#E23E4B',
  primaryStrong: '#A8192B',
  primarySoft: '#FFE9EA',
  accent: '#FF8A5B',
  accentSoft: '#FFF0E8',
  success: '#16A34A',
  warning: '#D97706',
  error: '#DC2626',
} as const;

export const lightColors: AppColors = {
  ...shared,
  secondary: '#18243A',
  background: '#F6F7FB',
  backgroundAlt: '#EEF1F7',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  border: '#E4E8F0',
  borderStrong: '#CBD2DF',
  text: '#162033',
  textMuted: '#657186',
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
  primary: '#FF5E6A',
  primaryStrong: '#FF8A92',
  primarySoft: '#3A1D24',
  accent: '#FFA07A',
  accentSoft: '#3A261D',
  secondary: '#E8EDF7',
  background: '#0E1320',
  // Light neutral fill needs dark label text; white-on-white was unreadable.
  onSecondary: '#121826',
  backgroundAlt: '#151C2C',
  surface: '#171F30',
  surfaceElevated: '#1E283C',
  border: '#2A3549',
  borderStrong: '#3B4861',
  text: '#F3F6FC',
  textMuted: '#9BA8BE',
  textInverse: '#121826',
  onPrimary: '#FFFFFF',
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
