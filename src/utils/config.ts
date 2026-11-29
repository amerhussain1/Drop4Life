import {
  APP_DEFAULT_CITY,
  APP_DEFAULT_COUNTRY,
  APP_DEFAULT_SEARCH_RADIUS_KM,
  APP_ENV,
  APP_MAX_SEARCH_RADIUS_KM,
  ENABLE_BACKGROUND_LOCATION,
  ENABLE_GEMINI_ASSISTANT,
  GOOGLE_WEB_CLIENT_ID,
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
} from '@env';
import { RADIUS_SEQUENCE_KM } from './radius';

const read = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';

const readNumber = (value: unknown, fallback: number): number => {
  const parsed = Number(read(value));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const readFlag = (value: unknown, fallback: boolean): boolean => {
  const raw = read(value).toLowerCase();
  if (raw === 'true') {
    return true;
  }
  if (raw === 'false') {
    return false;
  }
  return fallback;
};

export const env = {
  supabaseUrl: read(SUPABASE_URL),
  supabaseAnonKey: read(SUPABASE_ANON_KEY),
  googleWebClientId: read(GOOGLE_WEB_CLIENT_ID),
  environmentName: read(APP_ENV) || 'development',
  defaultCountry: read(APP_DEFAULT_COUNTRY) || 'Pakistan',
  defaultCity: read(APP_DEFAULT_CITY) || 'Multan',
  defaultRadiusKm: readNumber(APP_DEFAULT_SEARCH_RADIUS_KM, RADIUS_SEQUENCE_KM[0]),
  maxRadiusKm: readNumber(APP_MAX_SEARCH_RADIUS_KM, 50),
  enableBackgroundLocation: readFlag(ENABLE_BACKGROUND_LOCATION, false),
  enableGeminiAssistant: readFlag(ENABLE_GEMINI_ASSISTANT, true),
};

/**
 * True when public Supabase client configuration is missing.
 * In this mode the app uses clearly labelled local demo storage and never
 * pretends that a remote service is connected.
 */
export const isDemoMode = !env.supabaseUrl || !env.supabaseAnonKey;

export const demoModeReason = isDemoMode
  ? 'Supabase URL or anon key is blank in .env. Local demo mode is active; no remote account, donor, or location data is used.'
  : '';
