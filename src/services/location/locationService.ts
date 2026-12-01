import Geolocation from '@react-native-community/geolocation';
import { Platform } from 'react-native';
import { supabase } from '../supabase/client';
import { mapSavedLocation } from '../supabase/mappers';
import { readDemoState, writeDemoState } from '../storage/demoStorage';
import type {
  LocationCoordinates,
  PlaceSelection,
  SavedLocation,
} from '../../types/donor';
import type { LocationMode, LocationSource } from '../../types/app';

export class LocationError extends Error {
  constructor(
    message: string,
    public readonly code: 'permission' | 'unavailable' | 'timeout' | 'accuracy',
  ) {
    super(message);
    this.name = 'LocationError';
  }
}

let configurationApplied = false;

/**
 * The geolocation module must be configured once per app process. We request
 * permissions ourselves (see permissionService) so the library never prompts
 * on its own, and on Android we use the platform LocationManager because it
 * works without Google Play Services (including most emulators).
 */
function ensureGeolocationConfiguration() {
  if (configurationApplied) {
    return;
  }
  try {
    Geolocation.setRNConfiguration({
      skipPermissionRequests: true,
      authorizationLevel: 'whenInUse',
      locationProvider: Platform.OS === 'android' ? 'android' : 'auto',
      enableBackgroundLocationUpdates: false,
    });
    configurationApplied = true;
  } catch {
    // Keep the flag false so a later attempt can retry configuration.
  }
}

interface PositionOptions {
  enableHighAccuracy: boolean;
  timeout: number;
  maximumAge: number;
}

function getPositionOnce(
  options: PositionOptions,
  maxAccuracyMeters: number,
): Promise<LocationCoordinates> {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude, accuracy } = position.coords;
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
          reject(new LocationError('No usable GPS position was returned.', 'unavailable'));
          return;
        }
        if (typeof accuracy === 'number' && accuracy > maxAccuracyMeters) {
          reject(
            new LocationError(
              'GPS accuracy is too low. Move near a window or choose a location manually.',
              'accuracy',
            ),
          );
          return;
        }
        resolve({
          latitude,
          longitude,
          accuracy: typeof accuracy === 'number' ? accuracy : null,
          timestamp: position.timestamp || Date.now(),
        });
      },
      error => {
        const messages: Record<number, string> = {
          1: 'Location permission is denied. Enable it in device settings or choose a location manually.',
          2: 'Location is currently unavailable. Check that device location is turned on.',
          3: 'Location request timed out. Check that device location is turned on, then try again or choose a location manually.',
        };
        const code = error.code === 1 ? 'permission' : error.code === 3 ? 'timeout' : 'unavailable';
        reject(new LocationError(messages[error.code] ?? 'Could not read location.', code));
      },
      options,
    );
  });
}

/**
 * Foreground GPS only. Accuracy and timestamp are captured, never invented.
 * Tries a precise fix first, then retries with a cached/network fix so that
 * devices with weak GPS lock (or an emulator) can still resolve a position.
 */
export async function getCurrentPosition(): Promise<LocationCoordinates> {
  ensureGeolocationConfiguration();
  try {
    return await getPositionOnce(
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
      200,
    );
  } catch (firstAttempt) {
    if (firstAttempt instanceof LocationError && firstAttempt.code === 'permission') {
      throw firstAttempt;
    }
    try {
      return await getPositionOnce(
        { enableHighAccuracy: false, timeout: 20000, maximumAge: 300000 },
        5000,
      );
    } catch (secondAttempt) {
      throw secondAttempt instanceof LocationError ? secondAttempt : firstAttempt;
    }
  }
}

export async function saveLocation(
  userId: string,
  coordinates: LocationCoordinates,
  source: LocationSource,
  sharingMode: Exclude<LocationMode, 'off'>,
  place?: Pick<PlaceSelection, 'label' | 'city' | 'country'>,
): Promise<SavedLocation | null> {
  const capturedAt = new Date(coordinates.timestamp).toISOString();
  const location: SavedLocation = {
    userId,
    latitude: coordinates.latitude,
    longitude: coordinates.longitude,
    accuracy: coordinates.accuracy,
    capturedAt,
    source,
    sharingMode,
    label: place?.label ?? null,
    city: place?.city ?? null,
    country: place?.country ?? null,
  };

  if (!supabase) {
    await writeDemoState(current => ({ ...current, location }));
    return location;
  }

  const { data, error } = await supabase
    .from('user_locations')
    .upsert(
      {
        user_id: userId,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        captured_at: capturedAt,
        source,
        sharing_mode: sharingMode,
        label: location.label,
        city: location.city,
        country: location.country,
      },
      { onConflict: 'user_id' },
    )
    .select('*')
    .maybeSingle();
  if (error || !data) {
    return null;
  }
  return mapSavedLocation(data);
}

export async function getSavedLocation(userId: string): Promise<SavedLocation | null> {
  if (!supabase) {
    return (await readDemoState()).location;
  }
  const { data, error } = await supabase
    .from('user_locations')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  return error || !data ? null : mapSavedLocation(data);
}

export async function clearSavedLocation(userId: string): Promise<boolean> {
  if (!supabase) {
    await writeDemoState(current => ({ ...current, location: null }));
    return true;
  }
  const { error } = await supabase
    .from('user_locations')
    .delete()
    .eq('user_id', userId);
  return !error;
}
