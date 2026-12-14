import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from './useAuth';
import { useLocation } from './useLocation';
import { donorService, type SupportedCity } from '../services/donors/donorService';
import { requestService } from '../services/requests/requestService';
import { getSearchExplanation } from '../services/ai/geminiService';
import { env, isDemoMode } from '../utils/config';
import { applySearchFilters, filterExcludedDonors } from '../utils/donorFilter';
import { clampRadius, nextRadius } from '../utils/radius';
import type { BloodGroup } from '../types/app';
import type { DonorSearchResult } from '../types/donor';
import type { DailyExclusion } from '../types/request';

export interface DonorSearchOptions {
  initialRadiusKm?: number;
  exactOnly?: boolean;
  /** Explicit city chosen in filters; undefined = auto-pick, null = any/radius only. */
  cityId?: string | null;
}

export function useDonorSearch(
  bloodGroup: BloodGroup | null,
  options: DonorSearchOptions = {},
) {
  const { user, profile } = useAuth();
  const userId = user?.id;
  const preferredCityId = profile?.preferredCityId ?? null;
  const { location } = useLocation();
  const exactOnly = options.exactOnly ?? false;
  const requestedCityId = options.cityId;
  const [radiusKm, setRadiusKm] = useState(() =>
    clampRadius(options.initialRadiusKm ?? env.defaultRadiusKm, env.maxRadiusKm),
  );
  const [results, setResults] = useState<DonorSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string>('');
  const [cities, setCities] = useState<SupportedCity[]>([]);
  const [citiesLoaded, setCitiesLoaded] = useState(false);
  const [city, setCity] = useState<SupportedCity | null>(null);
  const [exclusions, setExclusions] = useState<DailyExclusion[]>([]);
  const searchSeq = useRef(0);

  // Keep the displayed radius in sync when filters are applied again.
  useEffect(() => {
    if (options.initialRadiusKm != null) {
      setRadiusKm(clampRadius(options.initialRadiusKm, env.maxRadiusKm));
    }
  }, [options.initialRadiusKm]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await donorService.getSupportedCities();
        if (!active) return;
        setCities(list);
        const preferred =
          (requestedCityId
            ? list.find(item => item.id === requestedCityId)
            : undefined) ??
          (preferredCityId
            ? list.find(item => item.id === preferredCityId)
            : undefined) ??
          list.find(
            item =>
              item.name.toLowerCase() ===
              (location?.city ?? env.defaultCity).toLowerCase(),
          ) ??
          list.find(
            item => item.name.toLowerCase() === env.defaultCity.toLowerCase(),
          ) ??
          list[0] ??
          null;
        setCity(requestedCityId === null ? null : preferred);
      } catch (caught) {
        if (!active) return;
        // City list failing must not block radius search.
        setCities([]);
        setCity(null);
        setError(
          caught instanceof Error
            ? `City list could not be loaded (${caught.message}). Searching by radius only.`
            : 'City list could not be loaded. Searching by radius only.',
        );
      } finally {
        if (active) setCitiesLoaded(true);
      }
      if (active && userId) {
        setExclusions(await requestService.getExclusions(userId));
      }
    })();
    return () => {
      active = false;
    };
  }, [location?.city, userId, preferredCityId, requestedCityId]);

  const runSearch = useCallback(
    async (requestedRadius: number) => {
      if (isDemoMode) {
        setError(
          'Donor search needs Supabase configured in .env. Local demo mode has no real donors.',
        );
        setHasSearched(true);
        return;
      }
      if (!user || !location || !bloodGroup) {
        setError('Complete your blood group and location before searching.');
        return;
      }
      const boundedRadius = clampRadius(requestedRadius, env.maxRadiusKm);
      const seq = ++searchSeq.current;
      setRadiusKm(boundedRadius);
      setLoading(true);
      setError(null);
      setExplanation('');
      setResults([]);
      try {
        const fetched = await donorService.search(
          {
            bloodGroup,
            radiusKm: boundedRadius,
            cityId: city?.id ?? null,
            latitude: location.latitude,
            longitude: location.longitude,
            exactOnly,
          },
          user.id,
        );
        if (seq !== searchSeq.current) return;
        const donors = filterExcludedDonors(
          applySearchFilters(fetched, bloodGroup, boundedRadius, exactOnly),
          exclusions,
          user.id,
        );
        setResults(donors);
        setHasSearched(true);
        setLoading(false);
        // Explanation is optional; never keep the spinner waiting for it.
        const text = await getSearchExplanation({
          donorCount: donors.length,
          radiusKm: boundedRadius,
          city: city?.name ?? location.city ?? env.defaultCity,
          bloodGroup,
        });
        if (seq === searchSeq.current) setExplanation(text);
      } catch (caught) {
        if (seq !== searchSeq.current) return;
        setResults([]);
        setHasSearched(true);
        setError(caught instanceof Error ? caught.message : 'Donor search failed.');
      } finally {
        if (seq === searchSeq.current) setLoading(false);
      }
    },
    [user, location, bloodGroup, city, exclusions, exactOnly],
  );

  const expandSearch = useCallback(() => {
    const next = nextRadius(radiusKm);
    if (next && next <= env.maxRadiusKm) {
      void runSearch(next);
    }
  }, [radiusKm, runSearch]);

  const canExpand = (() => {
    const next = nextRadius(radiusKm);
    return next !== null && next <= env.maxRadiusKm;
  })();

  return {
    radiusKm,
    results,
    loading,
    hasSearched,
    error,
    explanation,
    city,
    cities,
    citiesLoaded,
    setCity,
    exactOnly,
    canExpand,
    runSearch,
    expandSearch,
    refreshExclusions: async () => {
      if (user) {
        const fresh = await requestService.getExclusions(user.id);
        setExclusions(fresh);
        setResults(current =>
          filterExcludedDonors(current, fresh, user.id),
        );
      }
    },
  };
}
