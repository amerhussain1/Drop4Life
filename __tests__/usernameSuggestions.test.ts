import {
  buildUsernameCandidates,
  buildUsernameSuggestions,
  isValidUsername,
  normalizeUsername,
} from '../src/utils/username';

describe('username suggestions', () => {
  it('normalizes human names into valid usernames', () => {
    expect(normalizeUsername('  Ayesha Khan!  ')).toBe('ayesha_khan');
    expect(isValidUsername(normalizeUsername('Ayesha'))).toBe(true);
    expect(isValidUsername('bad name')).toBe(false);
  });

  it('builds several unique candidates from the display name', () => {
    const candidates = buildUsernameCandidates('Ayesha Khan', 6);
    expect(candidates.length).toBeGreaterThan(1);
    expect(candidates[0]).toBe('ayesha_khan');
    expect(new Set(candidates).size).toBe(candidates.length);
    expect(candidates.every(isValidUsername)).toBe(true);
  });

  it('excludes taken names and returns the requested number of suggestions', () => {
    const taken = ['ayesha_khan', 'ayeshakhan', 'ayesha'];
    const suggestions = buildUsernameSuggestions('Ayesha Khan', taken, 4);
    expect(suggestions).toHaveLength(4);
    expect(suggestions.some(name => taken.includes(name))).toBe(false);
    expect(suggestions.every(isValidUsername)).toBe(true);
  });

  it('handles very short display names', () => {
    const suggestions = buildUsernameSuggestions('A', [], 3);
    expect(suggestions).toHaveLength(3);
    expect(suggestions.every(name => name.length >= 3)).toBe(true);
  });
});
