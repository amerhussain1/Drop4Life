import 'react-native-url-polyfill/auto';
import type { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './AuthProvider';
import { AppModeProvider } from '../../context/AppModeContext';
import { LocationProvider } from './LocationProvider';
import { ThemeProvider } from '../../theme';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppModeProvider>
            <LocationProvider>{children}</LocationProvider>
          </AppModeProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
