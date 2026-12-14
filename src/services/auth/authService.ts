import 'react-native-url-polyfill/auto';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { supabase } from '../supabase/client';
import type { Database } from '../supabase/database.types';
import { mapProfile } from '../supabase/mappers';
import {
  clearDemoSession,
  patchDemoProfile,
  readDemoState,
  writeDemoState,
} from '../storage/demoStorage';
import { emailSchema, passwordSchema, usernameSchema } from '../../utils/validation';
import { buildUsernameSuggestions } from '../../utils/username';
import {
  classifyProfileSaveError,
  profileSaveErrorMessage,
  type ProfileSaveResult,
} from './profileSave';
import { env } from '../../utils/config';
import type { AuthUser, ProfileUpdate, SignUpInput, UserProfile } from '../../types/user';

export type AuthResult =
  | { user: AuthUser; needsEmailConfirmation?: boolean }
  | { user: null; message: string };

function demoUser(email: string, id: string): AuthUser {
  return { id, email: email.trim().toLowerCase() };
}

let googleSignInConfigured = false;

/** Configure once, with the real Web Client ID from .env (never an empty fallback). */
function configureGoogleSignIn(webClientId: string): void {
  if (googleSignInConfigured) {
    return;
  }
  GoogleSignin.configure({ webClientId, offlineAccess: false });
  googleSignInConfigured = true;
}

function describeGoogleError(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : 'Could not sign in with Google. Please try again.';
}

function demoProfile(user: AuthUser, input?: Partial<SignUpInput>): UserProfile {
  const now = new Date().toISOString();
  return {
    id: user.id,
    username:
      input?.username ??
      (user.email.split('@')[0].replace(/[^a-z0-9_]/g, '').slice(0, 20) || 'demo_user'),
    displayName: input?.displayName ?? 'Demo user',
    phoneNumber: input?.phoneNumber ?? null,
    bloodGroup: input?.bloodGroup ?? null,
    currentMode: input?.currentMode ?? 'recipient',
    isDonorAvailable: false,
    locationMode: 'off',
    onboardingCompleted: false,
    preferredCityId: null,
    createdAt: now,
    updatedAt: now,
  };
}

export const authService = {
  async getSession(): Promise<AuthUser | null> {
    if (!supabase) {
      return (await readDemoState()).user;
    }
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) {
      return null;
    }
    const metadata = user.user_metadata as Record<string, unknown>;
    const googleName =
      typeof metadata.full_name === 'string'
        ? metadata.full_name
        : typeof metadata.name === 'string'
          ? metadata.name
          : undefined;
    return { id: user.id, email: user.email ?? '', displayName: googleName };
  },

  async signUp(input: SignUpInput): Promise<AuthResult> {
    const validEmail = emailSchema.safeParse(input.email).success;
    const validPassword = passwordSchema.safeParse(input.password).success;
    if (!validEmail || !validPassword) {
      return { user: null, message: 'Check your email and password.' };
    }

    if (!supabase) {
      const user = demoUser(input.email, `demo-${Date.now()}`);
      await writeDemoState(current => ({
        ...current,
        user,
        profile: demoProfile(user, input),
      }));
      return { user };
    }

    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        data: {
          display_name: input.displayName.trim(),
          username: input.username.trim().toLowerCase(),
          phone_number: input.phoneNumber.trim(),
          blood_group: input.bloodGroup,
          current_mode: input.currentMode,
        },
      },
    });
    if (error) {
      return { user: null, message: error.message };
    }
    if (!data.user) {
      return { user: null, message: 'Sign up could not be completed.' };
    }
    return {
      user: { id: data.user.id, email: data.user.email ?? input.email },
      needsEmailConfirmation: !data.session,
    };
  },

  async signIn(email: string, password: string): Promise<AuthResult> {
    if (!emailSchema.safeParse(email).success || password.length === 0) {
      return { user: null, message: 'Enter a valid email and password.' };
    }
    if (!supabase) {
      const existing = await readDemoState();
      const sameUser =
        existing.user &&
        existing.user.email.toLowerCase() === email.trim().toLowerCase();
      const user = sameUser
        ? existing.user!
        : demoUser(email, `demo-${Date.now()}`);
      await writeDemoState(current => ({
        ...current,
        user,
        profile: sameUser ? (current.profile ?? demoProfile(user)) : demoProfile(user),
      }));
      return { user };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { user: null, message: error.message };
    }
    return {
      user: { id: data.user.id, email: data.user.email ?? email },
    };
  },

  /**
   * Native Google Sign-In, exchanged directly for a Supabase session with
   * signInWithIdToken. No redirect URL or browser flow is needed on Android.
   */
  async signInWithGoogle(): Promise<AuthResult> {
    if (!supabase) {
      return { user: null, message: 'Google Sign-In needs Supabase configured in .env.' };
    }
    const webClientId = env.googleWebClientId;
    if (!webClientId) {
      return { user: null, message: 'GOOGLE_WEB_CLIENT_ID is missing from .env.' };
    }

    try {
      configureGoogleSignIn(webClientId);
      const playServicesAvailable = await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });
      if (!playServicesAvailable) {
        return { user: null, message: 'Google Play Services are required for Google Sign-In.' };
      }

      const response = await GoogleSignin.signIn();
      if (response.type === 'cancelled') {
        return { user: null, message: 'Google Sign-In was cancelled.' };
      }
      const idToken = response.data.idToken;
      if (!idToken) {
        return { user: null, message: 'Google did not return an ID token. Please try again.' };
      }

      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });
      if (error) {
        return { user: null, message: error.message };
      }
      if (!data.user) {
        return { user: null, message: 'Google Sign-In could not be completed.' };
      }
      const googleName = response.data.user.name?.trim() || null;
      return {
        user: {
          id: data.user.id,
          email: data.user.email ?? '',
          displayName: googleName ?? undefined,
        },
      };
    } catch (error) {
      return { user: null, message: describeGoogleError(error) };
    }
  },

  async signOut(): Promise<void> {
    if (!googleSignInConfigured && env.googleWebClientId) {
      try {
        configureGoogleSignIn(env.googleWebClientId);
      } catch {
        // Continue with Supabase sign-out below.
      }
    }
    if (googleSignInConfigured) {
      try {
        await GoogleSignin.signOut();
      } catch {
        // Still complete the Supabase sign-out if Google's session cannot be cleared.
      }
    }
    if (!supabase) {
      await clearDemoSession();
      return;
    }
    await supabase.auth.signOut();
  },

  async resetPassword(email: string): Promise<{ ok: boolean; message: string }> {
    if (!emailSchema.safeParse(email).success) {
      return { ok: false, message: 'Enter a valid email address.' };
    }
    if (!supabase) {
      return {
        ok: false,
        message: 'Password reset needs Supabase configured in .env.',
      };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    return error
      ? { ok: false, message: error.message }
      : { ok: true, message: 'Check your email for the reset link.' };
  },

  async getProfile(userId: string): Promise<UserProfile | null> {
    if (!supabase) {
      return (await readDemoState()).profile;
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error || !data) {
      return null;
    }
    return mapProfile(data);
  },

  /** Returns null when availability cannot be verified (RPC missing or offline). */
  async checkUsernameAvailability(
    username: string,
    userId?: string,
  ): Promise<boolean | null> {
    if (!supabase) {
      return null;
    }
    const normalized = username.trim().toLowerCase();
    if (!usernameSchema.safeParse(normalized).success) {
      return false;
    }
    const { data, error } = await supabase.rpc('is_username_available', {
      p_username: normalized,
      p_user_id: userId ?? null,
    });
    if (error) {
      return null;
    }
    return Boolean(data);
  },

  /** Server-generated suggestions, with an offline fallback for older projects. */
  async suggestUsernames(
    displayName: string,
    limit = 5,
  ): Promise<{ names: string[]; fromServer: boolean }> {
    if (supabase) {
      const { data, error } = await supabase.rpc('suggest_usernames', {
        p_display_name: displayName,
        p_limit: limit,
      });
      if (!error && data) {
        const names = data
          .map(row => row.username)
          .filter(name => usernameSchema.safeParse(name).success);
        if (names.length > 0) {
          return { names, fromServer: true };
        }
      }
    }
    return { names: buildUsernameSuggestions(displayName, [], limit), fromServer: false };
  },

  /**
   * Saves the full profile with an upsert. A blind UPDATE used to fail silently
   * when no profile row existed, which was reported as "username already taken".
   */
  async saveProfile(userId: string, patch: ProfileUpdate): Promise<ProfileSaveResult> {
    if (!supabase) {
      const profile = await patchDemoProfile(patch);
      return profile
        ? { ok: true, profile }
        : {
            ok: false,
            reason: 'missing_profile',
            message: profileSaveErrorMessage('missing_profile'),
          };
    }

    if (patch.displayName !== undefined && patch.displayName.trim().length < 2) {
      return { ok: false, reason: 'unknown', message: 'Enter your display name.' };
    }
    if (
      patch.phoneNumber !== undefined &&
      patch.phoneNumber.trim() !== '' &&
      !/^\+?[0-9][0-9\s-]{6,18}$/.test(patch.phoneNumber.trim())
    ) {
      return { ok: false, reason: 'unknown', message: 'Enter a valid phone number.' };
    }
    if (patch.username !== undefined) {
      const normalized = patch.username.trim().toLowerCase();
      if (!usernameSchema.safeParse(normalized).success) {
        return {
          ok: false,
          reason: 'invalid_username',
          message: profileSaveErrorMessage('invalid_username'),
        };
      }
      const available = await authService.checkUsernameAvailability(normalized, userId);
      if (available === false) {
        return {
          ok: false,
          reason: 'username_taken',
          message: profileSaveErrorMessage('username_taken'),
        };
      }
    }

    const { data: currentRow, error: readError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (readError) {
      const reason = classifyProfileSaveError(readError);
      return { ok: false, reason, message: profileSaveErrorMessage(reason, readError.message) };
    }

    const current = currentRow ? mapProfile(currentRow) : null;
    const row: Database['public']['Tables']['profiles']['Insert'] = {
      id: userId,
      username: (
        patch.username ??
        current?.username ??
        `user_${userId.replace(/-/g, '').slice(0, 12)}`
      )
        .trim()
        .toLowerCase(),
      display_name: patch.displayName ?? current?.displayName ?? 'Drop4Life user',
      phone_number:
        patch.phoneNumber !== undefined
          ? patch.phoneNumber.trim() || null
          : (current?.phoneNumber ?? null),
      blood_group: patch.bloodGroup ?? current?.bloodGroup ?? null,
      current_mode: patch.currentMode ?? current?.currentMode ?? 'recipient',
      is_donor_available: patch.isDonorAvailable ?? current?.isDonorAvailable ?? false,
      location_mode: patch.locationMode ?? current?.locationMode ?? 'off',
      onboarding_completed: patch.onboardingCompleted ?? current?.onboardingCompleted ?? false,
      preferred_city_id:
        patch.preferredCityId !== undefined
          ? patch.preferredCityId
          : (current?.preferredCityId ?? null),
    };

    const { data, error } = await supabase
      .from('profiles')
      .upsert(row, { onConflict: 'id' })
      .select('*')
      .maybeSingle();

    if (error) {
      const reason = classifyProfileSaveError(error);
      return { ok: false, reason, message: profileSaveErrorMessage(reason, error.message) };
    }
    if (!data) {
      return {
        ok: false,
        reason: 'missing_profile',
        message: profileSaveErrorMessage('missing_profile'),
      };
    }
    return { ok: true, profile: mapProfile(data) };
  },

  async updateProfile(userId: string, patch: ProfileUpdate): Promise<UserProfile | null> {
    const result = await authService.saveProfile(userId, patch);
    return result.ok ? result.profile : null;
  },

  /** Deletes app data. Auth-account deletion remains a manual owner task. */
  async deleteMyData(): Promise<{ ok: boolean; message: string }> {
    if (!supabase) {
      await writeDemoState(() => ({
        user: null,
        profile: null,
        location: null,
        requests: [],
        contactRequests: [],
        exclusions: [],
        reviews: [],
      }));
      return { ok: true, message: 'Local demo data removed.' };
    }
    const { error } = await supabase.rpc('delete_my_data');
    return error
      ? { ok: false, message: error.message }
      : { ok: true, message: 'App data removed. Account deletion requires support.' };
  },
};
