import * as fs from 'fs';
import * as path from 'path';

const root = path.resolve(__dirname, '..');

describe('app name', () => {
  it('is Drop4Life everywhere, never "Drop for Life"', () => {
    const appJson = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
    const stringsXml = fs.readFileSync(
      path.join(root, 'android/app/src/main/res/values/strings.xml'),
      'utf8',
    );
    const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');

    expect(appJson.name).toBe('Drop4Life');
    expect(appJson.displayName).toBe('Drop4Life');
    expect(stringsXml).toContain('name="app_name">Drop4Life<');
    expect(readme).toContain('Drop4Life');
    expect(JSON.stringify(appJson)).not.toContain('Drop for Life');
    expect(JSON.stringify(appJson)).not.toContain('Dropfour life');
  });
});
