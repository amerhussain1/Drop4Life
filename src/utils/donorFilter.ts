import type { BloodGroup } from '../types/app';
import type { DonorSearchResult } from '../types/donor';
import { isCompatibleDonorGroup } from './bloodCompatibility';
import type { DailyExclusion } from '../types/request';
import { hasExclusionExpired } from './dateTime';

/** Whitelist public fields. Extra columns from an RPC must never reach the UI. */
export function toSafeDonor(raw: DonorSearchResult & Record<string, unknown>): DonorSearchResult {
  return {
    userId: raw.userId,
    displayName: raw.displayName,
    username: raw.username,
    bloodGroup: raw.bloodGroup,
    approximateDistanceKm: Number(raw.approximateDistanceKm) || 0,
    broadArea: raw.broadArea ?? null,
    city: raw.city ?? null,
    isAvailable: raw.isAvailable,
    lastLocationAt: raw.lastLocationAt ?? null,
    locationSource: raw.locationSource ?? null,
    ratingCount: Number(raw.ratingCount ?? 0) || 0,
    ratingAverage:
      raw.ratingAverage == null || !Number.isFinite(Number(raw.ratingAverage))
        ? null
        : Number(raw.ratingAverage),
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

/**
 * Client-side safety net so the filter the user picked is always honoured,
 * even if a stale RPC returns extra rows: compatible (or exact) group only,
 * available donors only, de-duplicated, nearest first.
 */
export function applySearchFilters(
  donors: DonorSearchResult[],
  requestedGroup: BloodGroup,
  radiusKm: number,
  exactOnly = false,
): DonorSearchResult[] {
  const seen = new Set<string>();
  return donorsWithinRadius(donors, radiusKm).filter(donor => {
    if (seen.has(donor.userId)) return false;
    seen.add(donor.userId);
    return (
      donor.isAvailable &&
      isCompatibleDonorGroup(requestedGroup, donor.bloodGroup, exactOnly)
    );
  });
}
