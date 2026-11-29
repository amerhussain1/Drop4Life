import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import type { AppMode } from '../types/app';

interface ModeContextValue {
  mode: AppMode;
  isDonor: boolean;
  isRecipient: boolean;
  switching: boolean;
  switchMode: (next: AppMode, keepDonorAvailability?: boolean) => Promise<boolean>;
}

export const AppModeContext = createContext<ModeContextValue | null>(null);

export function AppModeProvider({ children }: { children: ReactNode }) {
  const { profile, updateProfile } = useAuth();
  const [switching, setSwitching] = useState(false);
  const mode: AppMode = profile?.currentMode ?? 'recipient';

  const switchMode = useCallback(
    async (next: AppMode, keepDonorAvailability = false) => {
      if (!profile || next === mode) {
        return false;
      }
      setSwitching(true);
      try {
        const patch =
          next === 'recipient' && !keepDonorAvailability
            ? { currentMode: next, isDonorAvailable: false }
            : { currentMode: next };
        const result = await updateProfile(patch);
        return Boolean(result);
      } finally {
        setSwitching(false);
      }
    },
    [profile, mode, updateProfile],
  );

  const value = useMemo<ModeContextValue>(
    () => ({
      mode,
      isDonor: mode === 'donor',
      isRecipient: mode === 'recipient',
      switching,
      switchMode,
    }),
    [mode, switching, switchMode],
  );

  return <AppModeContext.Provider value={value}>{children}</AppModeContext.Provider>;
}
