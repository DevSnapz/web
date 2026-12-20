import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { GitOAuthProvider } from '../types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseKey &&
    !supabaseUrl.includes('your-project-ref') &&
    !supabaseKey.includes('your_key_here')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        flowType: 'pkce',
        detectSessionInUrl: true,
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export async function signInWithGitProvider(provider: GitOAuthProvider) {
  if (!supabase) {
    return {
      error: new Error(
        'Supabase publishable key is not configured in .env.local yet.'
      ),
    };
  }
  return supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${window.location.origin}${window.location.pathname}${window.location.search}`,
    },
  });
}

export async function signOutUser() {
  if (!supabase) return { error: null };
  return supabase.auth.signOut();
}
