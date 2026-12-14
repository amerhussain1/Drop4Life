import type { DonorSearchResult } from '../../types/donor';

/** Hand-written until real credentials allow `supabase gen types typescript`. */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          phone_number: string | null;
          blood_group: string | null;
          current_mode: string;
          is_donor_available: boolean;
          location_mode: string;
          onboarding_completed: boolean;
          preferred_city_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name: string;
          phone_number?: string | null;
          blood_group?: string | null;
          current_mode?: string;
          is_donor_available?: boolean;
          location_mode?: string;
          onboarding_completed?: boolean;
          preferred_city_id?: string | null;
        };
        Update: {
          username?: string;
          display_name?: string;
          phone_number?: string | null;
          blood_group?: string | null;
          current_mode?: string;
          is_donor_available?: boolean;
          location_mode?: string;
          onboarding_completed?: boolean;
          preferred_city_id?: string | null;
        };
        Relationships: [];
      };
      cities: {
        Row: {
          id: string;
          name: string;
          country: string;
          boundary: unknown | null;
          boundary_source: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          country: string;
          boundary?: unknown | null;
          boundary_source?: string | null;
        };
        Update: {
          name?: string;
          country?: string;
          boundary?: unknown | null;
          boundary_source?: string | null;
        };
        Relationships: [];
      };
      user_locations: {
        Row: {
          user_id: string;
          latitude: number;
          longitude: number;
          accuracy: number | null;
          captured_at: string;
          source: string;
          sharing_mode: string;
          label: string | null;
          city: string | null;
          country: string | null;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          latitude: number;
          longitude: number;
          accuracy?: number | null;
          captured_at?: string;
          source: string;
          sharing_mode: string;
          label?: string | null;
          city?: string | null;
          country?: string | null;
        };
        Update: {
          latitude?: number;
          longitude?: number;
          accuracy?: number | null;
          captured_at?: string;
          source?: string;
          sharing_mode?: string;
          label?: string | null;
          city?: string | null;
          country?: string | null;
        };
        Relationships: [];
      };
      blood_requests: {
        Row: {
          id: string;
          recipient_id: string;
          blood_group: string;
          urgency: string;
          destination_area: string;
          note: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          recipient_id: string;
          blood_group: string;
          urgency: string;
          destination_area: string;
          note?: string | null;
          status?: string;
        };
        Update: {
          blood_group?: string;
          urgency?: string;
          destination_area?: string;
          note?: string | null;
          status?: string;
        };
        Relationships: [];
      };
      donor_contact_requests: {
        Row: {
          id: string;
          request_id: string;
          recipient_id: string;
          donor_id: string;
          status: string;
          phone_shared: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          request_id: string;
          recipient_id: string;
          donor_id: string;
          status?: string;
          phone_shared?: boolean;
        };
        Update: {
          status?: string;
          phone_shared?: boolean;
        };
        Relationships: [];
      };
      recipient_donor_exclusions: {
        Row: {
          id: string;
          recipient_id: string;
          donor_id: string;
          excluded_on: string;
          reason: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          recipient_id: string;
          donor_id: string;
          excluded_on: string;
          reason: string;
        };
        Update: {
          reason?: string;
        };
        Relationships: [];
      };
      donation_reviews: {
        Row: {
          id: string;
          request_id: string;
          donor_id: string;
          reviewer_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          request_id: string;
          donor_id: string;
          reviewer_id: string;
          rating: number;
          comment?: string | null;
        };
        Update: {
          rating?: number;
          comment?: string | null;
        };
        Relationships: [];
      };
      user_reports: {
        Row: {
          id: string;
          reporter_id: string;
          review_id: string | null;
          reason: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          reporter_id: string;
          review_id?: string | null;
          reason: string;
        };
        Update: {
          reason?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          body: string;
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          body: string;
          read?: boolean;
        };
        Update: {
          read?: boolean;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      search_nearby_donors: {
        Args: {
          p_latitude: number;
          p_longitude: number;
          p_radius_km: number;
          p_blood_group: string;
          p_city_id: string | null;
          p_recipient_id: string;
          p_local_date: string;
          p_exact_only?: boolean;
        };
        Returns: DonorSearchResult[];
      };
      get_supported_cities: {
        Args: Record<string, never>;
        Returns: Array<{
          id: string;
          name: string;
          country: string;
          has_boundary: boolean;
          boundary_source: string | null;
        }>;
      };
      submit_donation_review: {
        Args: {
          p_request_id: string;
          p_rating: number;
          p_comment: string | null;
        };
        Returns: { review_id: string }[];
      };
      reveal_donor_phone: {
        Args: { p_contact_id: string };
        Returns: Array<{ phone_number: string | null }>;
      };
      delete_my_data: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      is_username_available: {
        Args: { p_username: string; p_user_id?: string | null };
        Returns: boolean;
      };
      suggest_usernames: {
        Args: { p_display_name: string; p_limit?: number };
        Returns: Array<{ username: string }>;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
