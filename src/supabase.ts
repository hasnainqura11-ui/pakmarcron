import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

// Public browser-safe Supabase Project URL & Publishable Key (protected by PostgreSQL RLS)
const PUBLIC_SUPABASE_URL = 'https://sqlzmrheoyiuelzjgkfh.supabase.co';
const PUBLIC_SUPABASE_KEY = 'sb_publishable_K4g-9LnhVWEtaqUR5CLTbQ_OpmqpdF6';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || PUBLIC_SUPABASE_URL).trim();
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || PUBLIC_SUPABASE_KEY).trim();

export const isSupabaseConfigured = Boolean(
  rawUrl &&
    rawAnonKey &&
    (rawUrl.startsWith('https://') || rawUrl.startsWith('http://'))
);

export const supabaseUrl = rawUrl;
export const supabaseAnonKey = rawAnonKey;

export const supabaseProjectRef = (() => {
  try {
    const host = new URL(rawUrl).hostname;
    return host.split('.')[0] || '';
  } catch {
    return '';
  }
})();

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function getAuthUserEmail(u: User | null | undefined): string {
  if (!u) return '';
  if (typeof u.email === 'string' && u.email.trim()) {
    return u.email.trim().toLowerCase();
  }
  const metaEmail = (u.user_metadata as Record<string, unknown> | undefined)?.email;
  if (typeof metaEmail === 'string' && metaEmail.trim()) {
    return metaEmail.trim().toLowerCase();
  }
  return '';
}
