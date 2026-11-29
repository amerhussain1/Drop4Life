import { Linking } from 'react-native';

export function normalizePhone(input: string): string {
  return input.replace(/[^\d+]/g, '');
}

/** Shows only enough digits to identify a contact without exposing it in lists. */
export function maskPhone(input: string): string {
  const normalized = normalizePhone(input);
  if (normalized.length <= 4) {
    return normalized ? `••${normalized.slice(-2)}` : 'Not provided';
  }
  return `••••${normalized.slice(-4)}`;
}

/** Opens the dialer; the user must confirm and place the call themselves. */
export function openDialer(input: string): Promise<boolean> {
  const phone = normalizePhone(input);
  if (!phone) {
    return Promise.resolve(false);
  }
  return Linking.openURL(`tel:${phone}`).then(() => true, () => false);
}
