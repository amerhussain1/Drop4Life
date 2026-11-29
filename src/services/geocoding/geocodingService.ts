import { supabase } from '../supabase/client';
import type { PlaceSelection } from '../../types/donor';
import { geocodeQuerySchema } from '../../utils/validation';

interface GeocodeApiResult {
  place_id?: unknown;
  formatted?: unknown;
  city?: unknown;
  country?: unknown;
  geometry?: { lat?: unknown; lng?: unknown };
}

const asText = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null;
const asNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

/**
 * Calls OpenCage through a Supabase Edge Function so the API key stays server-side.
 * No key is ever read from the mobile bundle.
 */
export async function searchPlaces(query: string): Promise<PlaceSelection[]> {
  const parsed = geocodeQuerySchema.safeParse(query);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? 'Enter a place to search.');
  }
  if (!supabase) {
    throw new Error(
      'Manual location search needs Supabase configured in .env and the OpenCage Edge Function deployed.',
    );
  }

  const { data, error } = await supabase.functions.invoke<{ results?: GeocodeApiResult[] }>(
    'opencage-geocode',
    { body: { query: parsed.data } },
  );
  if (error) {
    throw new Error(error.message || 'Location search failed. Try again.');
  }

  return (data?.results ?? [])
    .map((item, index): PlaceSelection | null => {
      const latitude = asNumber(item.geometry?.lat);
      const longitude = asNumber(item.geometry?.lng);
      const label = asText(item.formatted);
      if (latitude === null || longitude === null || !label) {
        return null;
      }
      return {
        placeId: asText(item.place_id) ?? `result-${index}`,
        label,
        city: asText(item.city),
        country: asText(item.country),
        latitude,
        longitude,
      };
    })
    .filter((item): item is PlaceSelection => item !== null);
}
