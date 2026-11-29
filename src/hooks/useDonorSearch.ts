import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { useLocation } from './useLocation';
import { donorService, type SupportedCity } from '../services/donors/donorService';
import { requestService } from '../services/requests/requestService';
import { getSearchExplanation } from '../services/ai/geminiService';
import { env } from '../utils/config';
import { donorsWithinRadius, filterExcludedDonors } from '../utils/donorFilter';
import { clampRadius, nextRadius } from '../utils/radius';
import type { BloodGroup } from '../types/app';
import type { DonorSearchResult } from '../types/donor';
import type { DailyExclusion } from '../types/request';

export function useDonorSearch(bloodGroup: BloodGroup | null) {
  const { user } = useAuth();
  const userId = user?.id;
  const { location } = useLocation();
  const [radiusKm, setRadiusKm] = useState(clampRadius(env.defaultRadiusKm, env.maxRadiusKm));
  const [results, setResults] = useState<DonorSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string>('');
  const [cities, setCities] = useState<SupportedCity[]>([]);
  const [city, setCity] = useState<SupportedCity | null>(null);
  const [exclusions, setExclusions] = useState<DailyExclusion[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      const list = await donorService.getSupportedCities();
      if (!active) {
        return;
      }
      setCities(list);
      const preferred =
        list.find(item => item.name.toLowerCase() === (location?.city ?? env.defaultCity).toLowerCase()) ??
        list.find(item => item.name.toLowerCase() === env.defaultCity.toLowerCase()) ??
        list[0] ??
        null;
      setCity(preferred);
      if (userId) {
        setExclusions(await requestService.getExclusions(userId));
      }
    })();
    return () => {
      active = false;
    };
  }, [location?.city, userId]);

  const runSearch = useCallback(
    async (requestedRadius: number, progressive = false) => {
      if (!user || !location || !bloodGroup) {
        setError('Complete your blood group and location before searching.');
        return;
      }
      if (!city) {
        setError(
          cities.length === 0
            ? 'No supported city is configured. City-restricted search is not ready.'
            : 'Choose a supported city before searching.',
        );
        return;
      }
      if (!city.hasBoundary) {
        setError(
          `The boundary for ${city.name} has not been configured from a trusted source. City-restricted search is not ready.`,
        );
        return;
      }

      const boundedRadius = clampRadius(requestedRadius, env.maxRadiusKm);
      setRadiusKm(boundedRadius);
      setLoading(true);
      setError(null);
      setExplanation('');
      try {
        let current = boundedRadius;
        let donors: DonorSearchResult[] = [];
        while (true) {
          const fetched = await donorService.search(
            {
              bloodGroup,
              radiusKm: current,
              cityId: city.id,
              latitude: location.latitude,
              longitude: location.longitude,
            },
            user.id,
          );
          donors = filterExcludedDonors(
            donorsWithinRadius(fetched, current),
            exclusions,
            user.id,
          );
          const next = progressive ? nextRadius(current) : null;
          if (!next || donors.length >= 3) {
            setRadiusKm(current);
            break;
          }
          current = next;
        }
        setResults(donors);
        setExplanation(
          await getSearchExplanation({
            donorCount: donors.length,
            radiusKm: current,
            city: city.name,
            bloodGroup,
          }),
        );
      } catch (caught) {
        setResults([]);
        setError(caught instanceof Error ? caught.message : 'Donor search failed.');
      } finally {
        setLoading(false);
      }
    },
    [user, location, bloodGroup, city, cities.length, exclusions],
  );

  const expandSearch = useCallback(() => {
    const next = nextRadius(radiusKm);
    if (next && next <= env.maxRadiusKm) {
      void runSearch(next, false);
    }
  }, [radiusKm, runSearch]);

  return {
    radiusKm,
    results,
    loading,
    error,
    explanation,
    city,
    cities,
    runSearch,
    expandSearch,
    refreshExclusions: async () => {
      if (user) {
        setExclusions(await requestService.getExclusions(user.id));
      }
    },
  };
}
