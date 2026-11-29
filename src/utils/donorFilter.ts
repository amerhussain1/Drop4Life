import type { DonorSearchResult } from '../types/donor';
import type { DailyExclusion } from '../types/request';
import { hasExclusionExpired } from './dateTime';

/** Whitelist public fields. Extra columns from an RPC must never reach the UI. */
export function toSafeDonor(raw: DonorSearchResult & Record<string, unknown>): DonorSearchResult {
  return {
    userId: raw.userId,
    displayName: raw.displayName,
    username: raw.username,
    bloodGroup: raw.bloodGroup,
    approximateDistanceKm: raw.approximateDistanceKm,
    broadArea: raw.broadArea ?? null,
    city: raw.city ?? null,
    isAvailable: raw.isAvailable,
    lastLocationAt: raw.lastLocationAt ?? null,
    locationSource: raw.locationSource ?? null,
    ratingCount: raw.ratingCount ?? 0,
    ratingAverage: raw.ratingAverage ?? null,
  };
}

export function filterExcludedDonors(
  donors: DonorSearchResult[],
  exclusions: DailyExclusion[],
  recipientId: string,
  now: Date = new Date(),
): DonorSearchResult[] {
  const excludedIds = new Set(
    exclusions
      .filter(
        item =>
          item.recipientId === recipientId && !hasExclusionExpired(item.excludedOn, now),
      )
      .map(item => item.donorId),
  );
  return donors.filter(donor => !excludedIds.has(donor.userId));
}

export function sortByDistance(donors: DonorSearchResult[]): DonorSearchResult[] {
  return [...donors].sort(
    (a, b) => a.approximateDistanceKm - b.approximateDistanceKm,
  );
}

export function donorsWithinRadius(
  donors: DonorSearchResult[],
  radiusKm: number,
): DonorSearchResult[] {
  return sortByDistance(
    donors.filter(donor => donor.approximateDistanceKm <= radiusKm),
  );
}
