import * as fs from 'fs';
import * as path from 'path';

const migration = fs.readFileSync(
  path.join(__dirname, '..', 'supabase', 'migrations', '0005_username_helpers.sql'),
  'utf8',
);

describe('username database helpers migration', () => {
  it('defines a case-insensitive availability check that ignores the current user', () => {
    expect(migration).toMatch(/create or replace function public\.is_username_available/);
    expect(migration).toMatch(/lower\(pr\.username\) = candidate\.name/);
    expect(migration).toMatch(/pr\.id <> p_user_id/);
    expect(migration).toMatch(/grant execute on function public\.is_username_available/);
  });

  it('defines display-name based suggestions with the same username format', () => {
    expect(migration).toMatch(/create or replace function public\.suggest_usernames/);
    expect(migration).toMatch(/is_username_available\(v_/);
    expect(migration).toMatch(/grant execute on function public\.suggest_usernames/);
  });

  it('uses the Google name when creating a profile', () => {
    expect(migration).toMatch(/raw_user_meta_data ->> 'full_name'/);
    expect(migration).toMatch(/raw_user_meta_data ->> 'name'/);
  });
});
