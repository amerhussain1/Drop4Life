import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { PlaceSelection, DonorSearchResult } from '../../types/donor';
import type { BloodGroup } from '../../types/app';

export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Onboarding: undefined;
  MainTabs: { screen?: 'Home' | 'Search' | 'Requests' | 'Profile' } | undefined;
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
  ForgotPassword: undefined;
  ProfileSetup: undefined;
  BloodGroup: undefined;
  LocationIntro: undefined;
  GPSSetup: undefined;
  ManualLocation: undefined;
  LocationConfirm: { place: PlaceSelection };
  Home: undefined;
  Search: undefined;
  Requests: undefined;
  Profile: undefined;
  Availability: undefined;
  DonorProfile: undefined;
  DonorResults:
    | {
        bloodGroup?: BloodGroup;
        radiusKm?: number;
        exactOnly?: boolean;
        cityId?: string | null;
        /** Changes on every Apply so results auto-search with the new filters. */
        appliedAt?: number;
      }
    | undefined;
  SearchFilters:
    | {
        bloodGroup?: BloodGroup;
        radiusKm?: number;
        exactOnly?: boolean;
        cityId?: string | null;
      }
    | undefined;
  CreateRequest: undefined;
  DonorDetails: { donor: DonorSearchResult; neededBloodGroup?: BloodGroup };
  RequestDetails: { requestId: string };
  RequestHistory: undefined;
  DonationReview: { requestId: string; donorId: string };
  EditProfile: undefined;
  Settings: undefined;
  Help: undefined;
  Privacy: undefined;
  Safety: undefined;
};

export type AppNavigation = NativeStackNavigationProp<RootStackParamList>;

export type TabName = 'Home' | 'Search' | 'Requests' | 'Profile';
