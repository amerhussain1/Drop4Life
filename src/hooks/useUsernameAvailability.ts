import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { usernameSchema } from '../utils/validation';

export type UsernameStatus =
  | 'idle'
  | 'invalid'
  | 'checking'
  | 'available'
  | 'taken'
  | 'unverified';

const DEBOUNCE_MS = 350;

/** Checks the typed username and builds suggestions from the display name. */
export function useUsernameAvailability(displayName: string, username: string) {
  const { checkUsernameAvailability, suggestUsernames } = useAuth();
  const [status, setStatus] = useState<UsernameStatus>('idle');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [checkingSuggestions, setCheckingSuggestions] = useState(true);

  useEffect(() => {
    let active = true;
    const normalized = username.trim().toLowerCase();
    const valid = usernameSchema.safeParse(normalized).success;
    setStatus(valid ? 'checking' : 'invalid');
    setCheckingSuggestions(true);

    const timer = setTimeout(async () => {
      if (!valid) {
        setSuggestions([]);
        setCheckingSuggestions(false);
        return;
      }
      const [available, suggested] = await Promise.all([
        checkUsernameAvailability(normalized),
        suggestUsernames(displayName, 5),
      ]);
      if (!active) {
        return;
      }
      setStatus(available === null ? 'unverified' : available ? 'available' : 'taken');
      setSuggestions(suggested.names.filter(name => name !== normalized));
      setCheckingSuggestions(false);
    }, DEBOUNCE_MS);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [displayName, username, checkUsernameAvailability, suggestUsernames]);

  return { status, suggestions, checkingSuggestions };
}
