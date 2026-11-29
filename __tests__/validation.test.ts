import { loginSchema, passwordSchema, signUpSchema, usernameSchema } from '../src/utils/validation';
import type { SignUpInput } from '../src/types/user';

const valid: SignUpInput = {
  displayName: 'Ayesha Khan',
  username: 'ayesha_k',
  email: 'ayesha@example.com',
  password: 'blood123',
  phoneNumber: '+923001234567',
  bloodGroup: 'O+',
  currentMode: 'donor',
};

describe('form validation', () => {
  it('rejects an invalid email', () => {
    expect(loginSchema.safeParse({ email: 'not-an-email', password: 'x' }).success).toBe(false);
  });

  it('rejects a weak password', () => {
    expect(passwordSchema.safeParse('short').success).toBe(false);
    expect(passwordSchema.safeParse('lettersonly').success).toBe(false);
    expect(passwordSchema.safeParse('blood123').success).toBe(true);
  });

  it('normalizes and validates usernames', () => {
    expect(usernameSchema.parse('Ayesha_K')).toBe('ayesha_k');
    expect(usernameSchema.safeParse('ab').success).toBe(false);
    expect(usernameSchema.safeParse('bad name!').success).toBe(false);
  });

  it('accepts a complete sign-up and rejects an invalid blood group', () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true);
    expect(signUpSchema.safeParse({ ...valid, bloodGroup: 'XX' }).success).toBe(false);
  });
});
