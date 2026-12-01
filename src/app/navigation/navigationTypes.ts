import type { NavigationProp } from '@react-navigation/native';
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
  ManualLocation: { returnToPrevious?: boolean } | undefined;
  LocationConfirm: { place: PlaceSelection; returnToPrevious?: boolean };
  Home: undefined;
  Search: undefined;
  Requests: undefined;
  Profile: undefined;
  Availability: undefined;
  DonorProfile: undefined;
  DonorResults: { bloodGroup?: BloodGroup; radiusKm?: number } | undefined;
  SearchFilters: { bloodGroup?: BloodGroup; radiusKm?: number } | undefined;
  CreateRequest: undefined;
  DonorDetails: { donor: DonorSearchResult };
  RequestDetails: { requestId: string };
  RequestHistory: undefined;
  DonationReview: { requestId: string; donorId: string };
  EditProfile: undefined;
  Settings: undefined;
  Help: undefined;
  Privacy: undefined;
  Safety: undefined;
};

export type AppNavigation = NavigationProp<RootStackParamList>;

export type TabName = 'Home' | 'Search' | 'Requests' | 'Profile';
