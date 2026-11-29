export type AppMode = 'donor' | 'recipient';

export const BLOOD_GROUPS = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export type LocationMode =
  | 'foreground_only'
  | 'background_enabled'
  | 'manual'
  | 'off';

export type LocationSource = 'gps' | 'manual';

export type Urgency = 'routine' | 'urgent' | 'emergency';

export type RequestStatus =
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'cancelled'
  | 'completed';

export type ExclusionReason =
  | 'unavailable'
  | 'out_of_city'
  | 'declined'
  | 'no_response'
  | 'other';

export const APP_NAME = 'Drop4Life';

export const isBloodGroup = (value: string): value is BloodGroup =>
  (BLOOD_GROUPS as readonly string[]).includes(value);
