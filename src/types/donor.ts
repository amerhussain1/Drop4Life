import type { BloodGroup, LocationSource } from './app';

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  timestamp: number;
}

export interface PlaceSelection {
  placeId: string;
  label: string;
  city: string | null;
  country: string | null;
  latitude: number;
  longitude: number;
}

export interface SavedLocation {
  userId: string;
  latitude: number;
  longitude: number;
  accuracy: number | null;
  capturedAt: string;
  source: LocationSource;
  sharingMode: 'foreground_only' | 'background_enabled' | 'manual' | 'off';
  label: string | null;
  city: string | null;
  country: string | null;
}

/** Safe public shape returned by the donor-search RPC. No coordinates or phone numbers. */
export interface DonorSearchResult {
  userId: string;
  displayName: string;
  username: string;
  bloodGroup: BloodGroup;
  approximateDistanceKm: number;
  broadArea: string | null;
  city: string | null;
  isAvailable: boolean;
  lastLocationAt: string | null;
  locationSource: LocationSource | null;
  ratingCount: number;
  ratingAverage: number | null;
}

export interface SearchParams {
  bloodGroup: BloodGroup;
  radiusKm: number;
  /** Null when no city row is configured yet; radius still restricts results. */
  cityId: string | null;
  latitude: number;
  longitude: number;
  /** True = only the exact requested group; false = compatible donor groups. */
  exactOnly?: boolean;
}
