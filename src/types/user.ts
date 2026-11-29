import type { AppMode, BloodGroup, LocationMode } from './app';

export interface AuthUser {
  id: string;
  email: string;
  /** Name supplied by the identity provider, used to prefill onboarding. */
  displayName?: string;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  phoneNumber: string | null;
  bloodGroup: BloodGroup | null;
  currentMode: AppMode;
  isDonorAvailable: boolean;
  locationMode: LocationMode;
  onboardingCompleted: boolean;
  preferredCityId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SignUpInput {
  displayName: string;
  username: string;
  email: string;
  password: string;
  phoneNumber: string;
  bloodGroup: BloodGroup;
  currentMode: AppMode;
}

export interface ProfileUpdate {
  username?: string;
  displayName?: string;
  phoneNumber?: string;
  bloodGroup?: BloodGroup;
  currentMode?: AppMode;
  isDonorAvailable?: boolean;
  locationMode?: LocationMode;
  onboardingCompleted?: boolean;
  preferredCityId?: string | null;
}
