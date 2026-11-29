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
  /** The RPC enforces mode, availability, city boundary, radius and daily exclusions. */
  async search(params: SearchParams, recipientId: string): Promise<DonorSearchResult[]> {
    if (!supabase) {
      return [];
    }
    const { data, error } = await supabase.rpc('search_nearby_donors', {
      p_latitude: params.latitude,
      p_longitude: params.longitude,
      p_radius_km: params.radiusKm,
      p_blood_group: params.bloodGroup,
      p_city_id: params.cityId,
      p_recipient_id: recipientId,
      p_local_date: getLocalDateKey(),
    });
    if (error) {
      throw new Error(error.message || 'Donor search failed.');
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
    const { data, error } = await supabase
      .from('cities')
      .select('id, name, country, boundary, boundary_source')
      .order('name');
    if (error || !data) {
      return [];
    }
    return data.map(row => ({
      id: row.id,
      name: row.name,
      country: row.country,
      hasBoundary: row.boundary !== null,
      boundarySource: row.boundary_source,
    }));
  },
};
