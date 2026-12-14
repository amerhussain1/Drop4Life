import {
  compatibleDonorGroups,
  isCompatibleDonorGroup,
} from '../src/utils/bloodCompatibility';
import { applySearchFilters } from '../src/utils/donorFilter';
import { nextRadius } from '../src/utils/radius';
import type { DonorSearchResult } from '../src/types/donor';
import type { BloodGroup } from '../src/types/app';

const donor = (
  userId: string,
  bloodGroup: BloodGroup,
  distance: number,
  isAvailable = true,
): DonorSearchResult => ({
  userId,
  displayName: `Donor ${userId}`,
  username: `donor_${userId}`,
  bloodGroup,
  approximateDistanceKm: distance,
  broadArea: 'Multan',
  city: 'Multan',
  isAvailable,
  lastLocationAt: new Date().toISOString(),
  locationSource: 'gps',
  ratingCount: 0,
  ratingAverage: null,
});

describe('blood compatibility filter', () => {
  it('shows compatible donor groups for each requested group', () => {
    expect(compatibleDonorGroups('O-')).toEqual(['O-']);
    expect(compatibleDonorGroups('A+')).toEqual(['O-', 'O+', 'A-', 'A+']);
    expect(compatibleDonorGroups('AB+')).toHaveLength(8);
    expect(isCompatibleDonorGroup('A+', 'O-')).toBe(true);
    expect(isCompatibleDonorGroup('A+', 'B+')).toBe(false);
    expect(isCompatibleDonorGroup('O-', 'O+')).toBe(false);
  });

  it('exact-only narrows to the requested group', () => {
    expect(compatibleDonorGroups('A+', true)).toEqual(['A+']);
    expect(isCompatibleDonorGroup('A+', 'O-', true)).toBe(false);
  });

  it('applySearchFilters honours group, radius, availability and duplicates', () => {
    const list = [
      donor('a', 'O-', 3),
      donor('b', 'B+', 2),
      donor('c', 'A+', 20),
      donor('d', 'A-', 4, false),
      donor('a', 'O-', 3),
    ];
    expect(
      applySearchFilters(list, 'A+', 10).map(item => item.userId),
    ).toEqual(['a']);
    expect(
      applySearchFilters(list, 'A+', 10, true).map(item => item.userId),
    ).toEqual([]);
    expect(
      applySearchFilters(list, 'AB+', 25).map(item => item.userId),
    ).toEqual(['b', 'a', 'c']);
  });

  it('nextRadius works from a non-sequence starting radius', () => {
    expect(nextRadius(7)).toBe(10);
    expect(nextRadius(1)).toBe(5);
    expect(nextRadius(49)).toBe(50);
    expect(nextRadius(50)).toBeNull();
  });
});
