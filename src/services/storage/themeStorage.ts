import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from '../../theme/tokens';

const STORAGE_KEY = 'drop4life.theme.v1';

const validModes: ThemeMode[] = ['system', 'light', 'dark'];

export async function readThemeMode(): Promise<ThemeMode> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return validModes.includes(raw as ThemeMode) ? (raw as ThemeMode) : 'system';
  } catch {
    return 'system';
  }
}

export async function writeThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // A failed preferences write must never block the UI.
  }
}
