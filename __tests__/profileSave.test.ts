import {
  classifyProfileSaveError,
  profileSaveErrorMessage,
} from '../src/services/auth/profileSave';

describe('profile save error reporting', () => {
  it('recognizes a duplicate username instead of guessing', () => {
    expect(classifyProfileSaveError({ code: '23505', message: 'duplicate key value' })).toBe(
      'username_taken',
    );
    expect(profileSaveErrorMessage('username_taken')).toMatch(/already taken/i);
  });

  it('reports missing database tables honestly', () => {
    expect(classifyProfileSaveError({ code: '42P01', message: 'relation does not exist' })).toBe(
      'database_not_set_up',
    );
    expect(classifyProfileSaveError({ code: 'PGRST205', message: 'schema cache' })).toBe(
      'database_not_set_up',
    );
    expect(profileSaveErrorMessage('database_not_set_up')).toMatch(/migrations/i);
  });

  it('separates network failures and unknown errors from username conflicts', () => {
    expect(classifyProfileSaveError({ message: 'Failed to fetch' })).toBe('network');
    expect(classifyProfileSaveError({ code: '42501', message: 'permission denied' })).toBe(
      'unknown',
    );
    expect(classifyProfileSaveError(null)).toBe('unknown');
  });
});
