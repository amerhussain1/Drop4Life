import type { AppMode, BloodGroup, LocationMode, LocationSource } from '../../types/app';
import type { SavedLocation } from '../../types/donor';
import type { BloodRequest, ContactRequest, RequestStatus, Urgency } from '../../types/request';
import type { UserProfile } from '../../types/user';
import { isBloodGroup } from '../../types/app';
import type { Database } from './database.types';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type LocationRow = Database['public']['Tables']['user_locations']['Row'];
type RequestRow = Database['public']['Tables']['blood_requests']['Row'];
type ContactRow = Database['public']['Tables']['donor_contact_requests']['Row'];

const asBloodGroup = (value: string | null): BloodGroup | null =>
  value && isBloodGroup(value) ? value : null;

export function mapProfile(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    phoneNumber: row.phone_number,
    bloodGroup: asBloodGroup(row.blood_group),
    currentMode: row.current_mode as AppMode,
    isDonorAvailable: row.is_donor_available,
    locationMode: row.location_mode as LocationMode,
    onboardingCompleted: row.onboarding_completed,
    preferredCityId: row.preferred_city_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapSavedLocation(row: LocationRow): SavedLocation {
  return {
    userId: row.user_id,
    latitude: row.latitude,
    longitude: row.longitude,
    accuracy: row.accuracy,
    capturedAt: row.captured_at,
    source: row.source as LocationSource,
    sharingMode: row.sharing_mode as SavedLocation['sharingMode'],
    label: row.label,
    city: row.city,
    country: row.country,
  };
}

export function mapBloodRequest(row: RequestRow): BloodRequest {
  return {
    id: row.id,
    recipientId: row.recipient_id,
    bloodGroup: row.blood_group,
    urgency: row.urgency as Urgency,
    destinationArea: row.destination_area,
    note: row.note,
    status: row.status as RequestStatus,
    createdAt: row.created_at,
  };
}

export function mapContactRequest(row: ContactRow): ContactRequest {
  return {
    id: row.id,
    requestId: row.request_id,
    recipientId: row.recipient_id,
    donorId: row.donor_id,
    status: row.status as RequestStatus,
    phoneShared: row.phone_shared,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
