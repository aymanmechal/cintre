import type { SupabaseClient } from '@supabase/supabase-js';
import { fetchWithServerClock } from './serverClock';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let client: Promise<SupabaseClient> | null = null;

// supabase-js est chargé à part : il pèse un tiers du JS principal et l'app s'ouvre sans lui.
export function getSupabase(): Promise<SupabaseClient | null> {
  if (!supabaseUrl || !supabaseAnonKey) return Promise.resolve(null);
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(supabaseUrl, supabaseAnonKey, { global: { fetch: fetchWithServerClock } }),
  );
  return client;
}
