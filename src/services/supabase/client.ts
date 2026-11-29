import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, isDemoMode } from '../../utils/config';
import type { Database } from './database.types';

/**
 * Public client only. The anon key is safe in the app bundle when RLS is on.
 * Service-role, Gemini and OpenCage keys never appear here.
 */
export const supabase: SupabaseClient<Database> | null = isDemoMode
  ? null
  : createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });

if (supabase) {
  AppState.addEventListener('change', state => {
    if (state === 'active') {
      void supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
