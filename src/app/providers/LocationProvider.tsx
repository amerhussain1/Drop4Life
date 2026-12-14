import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getSavedLocation, clearSavedLocation, saveLocation } from '../../services/location/locationService';
import { requestLocationPermission } from '../../services/location/permissionService';
import { getCurrentPosition } from '../../services/location/locationService';
import type { PlaceSelection, SavedLocation } from '../../types/donor';

interface LocationContextValue {
  location: SavedLocation | null;
  loading: boolean;
  error: string | null;
  clearError: () => void;
  refresh: () => Promise<void>;
  shareGps: () => Promise<boolean>;
  shareManual: (place: PlaceSelection) => Promise<boolean>;
  stopSharing: () => Promise<boolean>;
}

const LocationContext = createContext<LocationContextValue | null>(null);

export function LocationProvider({ children }: { children: ReactNode }) {
  const { user, updateProfile } = useAuth();
  const [location, setLocation] = useState<SavedLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) {
      setLocation(null);
      setLoading(false);
      return;
    }
    try {
      setLocation(await getSavedLocation(user.id));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const shareGps = useCallback(async () => {
    if (!user) {
      return false;
    }
    setError(null);
    setLoading(true);
    try {
      const outcome = await requestLocationPermission();
      if (outcome === 'denied' || outcome === 'never_ask_again') {
        setError(
          outcome === 'never_ask_again'
            ? 'Location is blocked. Enable it in Android settings or choose a location manually.'
            : 'Location permission was denied. You can choose a location manually instead.',
        );
        return false;
      }
      const coordinates = await getCurrentPosition();
      const saved = await saveLocation(user.id, coordinates, 'gps', 'foreground_only');
      if (!saved) {
        setError('Your location could not be saved. Please try again.');
        return false;
      }
      setLocation(saved);
      await updateProfile({ locationMode: 'foreground_only' });
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not read your location.');
      return false;
    } finally {
      setLoading(false);
    }
  }, [user, updateProfile]);

  const shareManual = useCallback(
    async (place: PlaceSelection) => {
      if (!user) {
        return false;
      }
      setError(null);
      setLoading(true);
      try {
        const saved = await saveLocation(
          user.id,
          {
            latitude: place.latitude,
            longitude: place.longitude,
            accuracy: null,
            timestamp: Date.now(),
          },
          'manual',
          'manual',
          place,
        );
        if (!saved) {
          setError('The selected location could not be saved.');
          return false;
        }
        setLocation(saved);
        await updateProfile({ locationMode: 'manual' });
        return true;
      } catch {
        setError('The selected location could not be saved.');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [user, updateProfile],
  );

  const stopSharing = useCallback(async () => {
    if (!user) {
      return false;
    }
    const ok = await clearSavedLocation(user.id);
    if (ok) {
      setLocation(null);
      await updateProfile({ locationMode: 'off', isDonorAvailable: false });
    }
    return ok;
  }, [user, updateProfile]);

  const value = useMemo<LocationContextValue>(
    () => ({
      location,
      loading,
      error,
      clearError: () => setError(null),
      refresh,
      shareGps,
      shareManual,
      stopSharing,
    }),
    [location, loading, error, refresh, shareGps, shareManual, stopSharing],
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used inside LocationProvider');
  }
  return context;
}
