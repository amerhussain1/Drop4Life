import { authService } from '../auth/authService';
import { supabase } from '../supabase/client';
import type { SearchParams, DonorSearchResult } from '../../types/donor';
import { toSafeDonor } from '../../utils/donorFilter';
import { getLocalDateKey } from '../../utils/dateTime';

export interface SupportedCity {
  id: string;
  name: string;
  country: string;
  hasBoundary: boolean;
  boundarySource: string | null;
}

export const donorService = {
  /**
   * The RPC enforces recipient mode, donor availability, compatible blood
   * group (or exact group when exactOnly), radius, the city boundary when
   * one is configured, and daily exclusions. When no boundary is configured
   * the radius alone restricts results, so search still works.
   */
  async search(params: SearchParams, recipientId: string): Promise<DonorSearchResult[]> {
    if (!supabase) {
      throw new Error(
        'Donor search needs Supabase configured in .env. Local demo mode has no real donors.',
      );
    }
    const { data, error } = await supabase.rpc('search_nearby_donors', {
      p_latitude: params.latitude,
      p_longitude: params.longitude,
      p_radius_km: params.radiusKm,
      p_blood_group: params.bloodGroup,
      p_city_id: params.cityId,
      p_recipient_id: recipientId,
      p_local_date: getLocalDateKey(),
      p_exact_only: params.exactOnly ?? false,
    });
    if (error) {
      // Most common cause after updating the app: migration 0007 not run yet.
      const hint = /search_nearby_donors|p_exact_only|schema cache/i.test(error.message)
        ? ' Run migration 0007_search_filter_and_request_sync.sql in the Supabase SQL Editor, then try again.'
        : '';
      throw new Error((error.message || 'Donor search failed.') + hint);
    }
    return (data ?? []).map(row =>
      toSafeDonor(row as DonorSearchResult & Record<string, unknown>),
    );
  },

  async setAvailability(userId: string, available: boolean) {
    return authService.updateProfile(userId, {
      isDonorAvailable: available,
      currentMode: 'donor',
    });
  },

  async getSupportedCities(): Promise<SupportedCity[]> {
    if (!supabase) {
      return [];
    }
    // Preferred: lightweight RPC (no boundary geometry shipped to phone).
    const rpc = await supabase.rpc('get_supported_cities');
    if (!rpc.error && rpc.data) {
      return rpc.data.map(row => ({
        id: row.id,
        name: row.name,
        country: row.country,
        hasBoundary: row.has_boundary,
        boundarySource: row.boundary_source,
      }));
    }
    // Fallback for projects where migration 0007 has not run yet.
    const { data, error } = await supabase
      .from('cities')
      .select('id, name, country, boundary_source')
      .order('name');
    if (error) {
      throw new Error(error.message || 'Could not load supported cities.');
    }
    return (data ?? []).map(row => ({
      id: row.id,
      name: row.name,
      country: row.country,
      // Boundary presence cannot be known without the geometry; search
      // works either way, so this flag is informational only.
      hasBoundary: row.boundary_source !== null,
      boundarySource: row.boundary_source,
    }));
  },
};
