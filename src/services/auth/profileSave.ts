import type { UserProfile } from '../../types/user';

export type ProfileSaveFailureReason =
  | 'invalid_username'
  | 'username_taken'
  | 'missing_profile'
  | 'database_not_set_up'
  | 'network'
  | 'unknown';

export type ProfileSaveResult =
  | { ok: true; profile: UserProfile }
  | { ok: false; reason: ProfileSaveFailureReason; message: string };

interface SaveError {
  code?: string;
  message?: string;
}

/** Turns a raw Supabase/Postgres error into a reason the UI can explain honestly. */
export function classifyProfileSaveError(error: SaveError | null): ProfileSaveFailureReason {
  if (!error) {
    return 'unknown';
  }
  const code = error.code ?? '';
  const message = error.message ?? '';
  if (code === '23505' || /duplicate key|unique constraint|already exists/i.test(message)) {
    return 'username_taken';
  }
  if (
    code === '42P01' ||
    code === 'PGRST205' ||
    /relation .* does not exist|could not find the table|schema cache/i.test(message)
  ) {
    return 'database_not_set_up';
  }
  if (/failed to fetch|network|timeout|timed out/i.test(message)) {
    return 'network';
  }
  return 'unknown';
}

/** User-facing text for a failed profile save. */
export function profileSaveErrorMessage(reason: ProfileSaveFailureReason, detail?: string): string {
  switch (reason) {
    case 'username_taken':
      return 'That username is already taken. Pick one of the suggestions or type another.';
    case 'invalid_username':
      return 'Use 3–20 lowercase letters, numbers or underscores for your username.';
    case 'database_not_set_up':
      return 'Your profile could not be saved because the database tables are missing. Apply the Supabase migrations (see SETUP.md), then try again.';
    case 'network':
      return 'Could not reach the database. Check your connection and try again.';
    case 'missing_profile':
      return 'Your profile could not be created. Please sign in again and try once more.';
    default:
      return detail || 'Could not save your changes. Please try again.';
  }
}
