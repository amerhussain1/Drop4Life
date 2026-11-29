import { usernameSchema } from './validation';

const MIN_LENGTH = 3;
const MAX_LENGTH = 20;
const SUFFIXES = ['1', '2', '3', '4', '5', '7', '10', '_1', '_2', '_3'];

/** Converts a human name into the lowercase format the database accepts. */
export function normalizeUsername(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, MAX_LENGTH);
}

export function isValidUsername(value: string): boolean {
  return usernameSchema.safeParse(value).success;
}

function withMinimumLength(value: string): string {
  if (value.length >= MIN_LENGTH) {
    return value;
  }
  return `user_${value || 'name'}`.slice(0, MAX_LENGTH);
}

/**
 * Builds candidate usernames from a display name. This is the offline fallback
 * used when the database suggestion RPC is not deployed yet.
 */
export function buildUsernameCandidates(displayName: string, limit = 8): string[] {
  const clean = normalizeUsername(displayName);
  const tokens = clean.split('_').filter(Boolean);
  const first = tokens[0] ?? '';
  const last = tokens.length > 1 ? tokens[tokens.length - 1] : '';
  const bases = [
    clean,
    tokens.join(''),
    last && first ? `${first}_${last}` : '',
    first,
  ];

  const candidates: string[] = [];
  const push = (value: string) => {
    const candidate = normalizeUsername(value);
    if (isValidUsername(candidate) && !candidates.includes(candidate)) {
      candidates.push(candidate);
    }
  };

  for (const rawBase of bases) {
    const base = withMinimumLength(rawBase.slice(0, 15));
    push(base);
    for (const suffix of SUFFIXES) {
      if (candidates.length >= limit) {
        break;
      }
      push(`${base.slice(0, MAX_LENGTH - suffix.length)}${suffix}`);
    }
    if (candidates.length >= limit) {
      break;
    }
  }
  return candidates.slice(0, limit);
}

/** Filters generated candidates against usernames already known to be taken. */
export function buildUsernameSuggestions(
  displayName: string,
  taken: Iterable<string>,
  limit = 5,
): string[] {
  const takenSet = new Set(Array.from(taken, normalizeUsername));
  return buildUsernameCandidates(displayName, Math.max(limit * 3, 12))
    .filter(candidate => !takenSet.has(candidate))
    .slice(0, limit);
}
