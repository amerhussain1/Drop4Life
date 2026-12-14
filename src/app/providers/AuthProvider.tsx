import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authService, type AuthResult } from '../../services/auth/authService';
import {
  profileSaveErrorMessage,
  type ProfileSaveResult,
} from '../../services/auth/profileSave';
import { supabase } from '../../services/supabase/client';
import type { AuthUser, ProfileUpdate, SignUpInput, UserProfile } from '../../types/user';

interface AuthContextValue {
  user: AuthUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isReady: boolean;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ ok: boolean; message: string }>;
  updateProfile: (patch: ProfileUpdate) => Promise<UserProfile | null>;
  saveProfile: (patch: ProfileUpdate) => Promise<ProfileSaveResult>;
  checkUsernameAvailability: (username: string) => Promise<boolean | null>;
  suggestUsernames: (
    displayName: string,
    limit?: number,
  ) => Promise<{ names: string[]; fromServer: boolean }>;
  refreshProfile: (userId?: string) => Promise<void>;
  deleteMyData: () => Promise<{ ok: boolean; message: string }>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async (userId?: string) => {
    const id = userId ?? user?.id;
    if (!id) {
      setProfile(null);
      return;
    }
    const next = await authService.getProfile(id);
    setProfile(next);
  }, [user?.id]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const sessionUser = await authService.getSession();
        if (!mounted) return;
        setUser(sessionUser);
        if (sessionUser) {
          await refreshProfile(sessionUser.id);
        }
      } catch {
        if (mounted) {
          setUser(null);
          setProfile(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    let unsubscribe: (() => void) | undefined;
    if (supabase) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        const metadata = session?.user?.user_metadata as Record<string, unknown> | undefined;
        const googleName =
          typeof metadata?.full_name === 'string'
            ? metadata.full_name
            : typeof metadata?.name === 'string'
              ? metadata.name
              : undefined;
        const nextUser = session?.user
          ? {
              id: session.user.id,
              email: session.user.email ?? '',
              displayName: googleName,
            }
          : null;
        setUser(nextUser);
        if (nextUser) {
          // Keep splash until profile resolves so existing users do not
          // flash into onboarding.
          setLoading(true);
          void refreshProfile(nextUser.id).finally(() => setLoading(false));
        } else {
          setProfile(null);
          setLoading(false);
        }
      });
      unsubscribe = data.subscription.unsubscribe;
    }
    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, [refreshProfile]);

  const saveProfile = useCallback(
    (patch: ProfileUpdate): Promise<ProfileSaveResult> => {
      const id = user?.id;
      if (!id) {
        return Promise.resolve({
          ok: false,
          reason: 'missing_profile',
          message: profileSaveErrorMessage('missing_profile'),
        });
      }
      return authService.saveProfile(id, patch);
    },
    [user?.id],
  );

  const checkUsernameAvailability = useCallback(
    (username: string) => authService.checkUsernameAvailability(username, user?.id),
    [user?.id],
  );

  const suggestUsernames = useCallback(
    (displayName: string, limit = 5) => authService.suggestUsernames(displayName, limit),
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      isReady: !loading,
      signUp: async input => {
        const result = await authService.signUp(input);
        // No session yet when email confirmation is required: stay signed
        // out so the user lands on Login, not a broken onboarding flow.
        if (result.user && !result.needsEmailConfirmation) {
          setUser(result.user);
          await refreshProfile(result.user.id);
        }
        return result;
      },
      signIn: async (email, password) => {
        const result = await authService.signIn(email, password);
        if (result.user) {
          setUser(result.user);
          await refreshProfile(result.user.id);
        }
        return result;
      },
      signInWithGoogle: async () => {
        const result = await authService.signInWithGoogle();
        if (result.user) {
          setUser(result.user);
          await refreshProfile(result.user.id);
        }
        return result;
      },
      signOut: async () => {
        await authService.signOut();
        setUser(null);
        setProfile(null);
      },
      resetPassword: authService.resetPassword,
      saveProfile: async patch => {
        const result = await saveProfile(patch);
        if (result.ok) {
          setProfile(result.profile);
        }
        return result;
      },
      updateProfile: async patch => {
        const result = await saveProfile(patch);
        if (result.ok) {
          setProfile(result.profile);
          return result.profile;
        }
        return null;
      },
      checkUsernameAvailability,
      suggestUsernames,
      refreshProfile,
      deleteMyData: async () => {
        const result = await authService.deleteMyData();
        if (result.ok) {
          setUser(null);
          setProfile(null);
        }
        return result;
      },
    }),
    [user, profile, loading, refreshProfile, saveProfile, checkUsernameAvailability, suggestUsernames],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
