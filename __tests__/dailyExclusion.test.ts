import { getLocalDateKey, hasExclusionExpired } from '../src/utils/dateTime';
import { filterExcludedDonors } from '../src/utils/donorFilter';
import type { DonorSearchResult } from '../src/types/donor';
import type { DailyExclusion } from '../src/types/request';

const donor = (id: string): DonorSearchResult => ({
  userId: id,
  displayName: id,
  username: id,
  bloodGroup: 'A+',
  approximateDistanceKm: 2,
  broadArea: null,
  city: 'Multan',
  isAvailable: true,
  lastLocationAt: null,
  locationSource: null,
  ratingCount: 0,
  ratingAverage: null,
});

describe('daily donor exclusion', () => {
  it('uses the device local calendar date', () => {
    expect(getLocalDateKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });

  it('hides an excluded donor for the rest of that local day', () => {
    const now = new Date(2026, 0, 5, 23, 59);
    const exclusions: DailyExclusion[] = [
      {
        id: 'e1',
        recipientId: 'r1',
        donorId: 'd1',
        excludedOn: '2026-01-05',
        reason: 'out_of_city',
        createdAt: now.toISOString(),
      },
    ];
    expect(filterExcludedDonors([donor('d1'), donor('d2')], exclusions, 'r1', now).map(d => d.userId)).toEqual(['d2']);
    expect(hasExclusionExpired('2026-01-05', now)).toBe(false);
  });

  it('allows the donor to reappear on the next local day', () => {
    const tomorrow = new Date(2026, 0, 6, 0, 1);
    expect(hasExclusionExpired('2026-01-05', tomorrow)).toBe(true);
    const exclusions: DailyExclusion[] = [
      {
        id: 'e1',
        recipientId: 'r1',
        donorId: 'd1',
        excludedOn: '2026-01-05',
        reason: 'declined',
        createdAt: '2026-01-05T10:00:00Z',
      },
    ];
    expect(filterExcludedDonors([donor('d1')], exclusions, 'r1', tomorrow).map(d => d.userId)).toEqual(['d1']);
  });

  it('does not hide donors excluded by a different recipient', () => {
    const exclusions: DailyExclusion[] = [
      {
        id: 'e2',
        recipientId: 'other',
        donorId: 'd1',
        excludedOn: getLocalDateKey(),
        reason: 'unavailable',
        createdAt: new Date().toISOString(),
      },
    ];
    expect(filterExcludedDonors([donor('d1')], exclusions, 'r1').map(d => d.userId)).toEqual(['d1']);
  });
});
