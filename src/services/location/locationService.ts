import Geolocation from '@react-native-community/geolocation';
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

/** Foreground GPS only. Accuracy and timestamp are captured, never invented. */
export function getCurrentPosition(): Promise<LocationCoordinates> {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude, accuracy } = position.coords;
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
          reject(new LocationError('No usable GPS position was returned.', 'unavailable'));
          return;
        }
        if (accuracy !== null && accuracy > 200) {
          reject(new LocationError('GPS accuracy is too low. Try again or choose manually.', 'accuracy'));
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
          1: 'Location permission is denied. Enable it in Android settings or choose a location manually.',
          2: 'Location is currently unavailable. Check device location services.',
          3: 'Location request timed out. Try again or choose a location manually.',
        };
        const code = error.code === 1 ? 'permission' : error.code === 3 ? 'timeout' : 'unavailable';
        reject(new LocationError(messages[error.code] ?? 'Could not read location.', code));
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  });
}

export async function saveLocation(
  userId: string,
  coordinates: LocationCoordinates,
  source: LocationSource,
  sharingMode: Exclude<LocationMode, 'off'>,
  place?: Pick<PlaceSelection, 'label' | 'city' | 'country'>,
): Promise<SavedLocation | null> {
  if (
    !Number.isFinite(coordinates.latitude) ||
    !Number.isFinite(coordinates.longitude) ||
    coordinates.latitude < -90 ||
    coordinates.latitude > 90 ||
    coordinates.longitude < -180 ||
    coordinates.longitude > 180
  ) {
    return null;
  }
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
  const { data, error } = await supabase
    .from('user_locations')
    .delete()
    .eq('user_id', userId)
    .select('user_id');
  return !error && Boolean(data && data.length > 0);
}
