import * as fs from 'fs';
import * as path from 'path';
import {
  FIRST_RADIUS_KM,
  MAX_RADIUS_KM,
  RADIUS_SEQUENCE_KM,
  clampRadius,
  nextRadius,
  shouldExpandSearch,
} from '../src/utils/radius';
import { donorsWithinRadius, toSafeDonor } from '../src/utils/donorFilter';
import type { DonorSearchResult } from '../src/types/donor';

const donor = (userId: string, distance: number): DonorSearchResult => ({
  userId,
  displayName: `Donor ${userId}`,
  username: `donor_${userId}`,
  bloodGroup: 'O+',
  approximateDistanceKm: distance,
  broadArea: 'Central Multan',
  city: 'Multan',
  isAvailable: true,
  lastLocationAt: new Date().toISOString(),
  locationSource: 'gps',
  ratingCount: 0,
  ratingAverage: null,
});

describe('progressive donor search', () => {
  it('starts at 5 km and expands only through the configured sequence', () => {
    expect(FIRST_RADIUS_KM).toBe(5);
    expect(RADIUS_SEQUENCE_KM).toEqual([5, 10, 15, 20, 30, 40, 50]);
    expect(nextRadius(5)).toBe(10);
    expect(nextRadius(40)).toBe(50);
    expect(nextRadius(50)).toBeNull();
  });

  it('never searches beyond 50 km', () => {
    expect(clampRadius(999)).toBe(50);
    expect(MAX_RADIUS_KM).toBe(50);
  });

  it('expands only when there are too few results', () => {
    expect(shouldExpandSearch(0, 5)).toBe(true);
    expect(shouldExpandSearch(3, 5)).toBe(false);
    expect(shouldExpandSearch(0, 50)).toBe(false);
  });

  it('sorts by distance and hides unsafe fields', () => {
    const list = [donor('b', 12), donor('a', 3)];
    expect(donorsWithinRadius(list, 5).map(item => item.userId)).toEqual(['a']);
    const raw = { ...donor('c', 1), phone_number: '+923001234567', latitude: 30.2 } as DonorSearchResult & Record<string, unknown>;
    expect(toSafeDonor(raw)).not.toHaveProperty('phone_number');
    expect(toSafeDonor(raw)).not.toHaveProperty('latitude');
  });

  it('search RPC enforces a configured boundary but works without one', () => {
    const sql = fs.readFileSync(
      path.join(
        __dirname,
        '../supabase/migrations/0007_search_filter_and_request_sync.sql',
      ),
      'utf8',
    );
    expect(sql).toContain('ST_Intersects');
    expect(sql).toContain('city_boundary is null');
    expect(sql).toContain('p_exact_only');
    expect(sql).toContain("when 'AB+'");
    expect(sql).not.toContain('City boundary is not configured');
  });
});
