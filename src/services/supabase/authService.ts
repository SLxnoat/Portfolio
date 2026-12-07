import type { Session } from '@supabase/supabase-js';
import { normalizeError } from '../../utils/sanitize';
import { getSupabaseClient, isSupabaseConfigured } from './client';

export const authService = {
  isConfigured(): boolean {
    return isSupabaseConfigured;
  },

  async getSession(): Promise<Session | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    const { data, error } = await client.auth.getSession();
    if (error) return null;
    return data.session;
  },

  async signIn(email: string, password: string): Promise<Session> {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase Auth is not configured in environment variables.');
    }

    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      throw new Error(normalizeError(error, 'Invalid credentials'));
    }
    return data.session;
  },

  async signOut(): Promise<void> {
    const client = getSupabaseClient();
    if (!client) return;
    await client.auth.signOut();
  },

  onAuthStateChange(callback: (session: Session | null) => void): () => void {
    const client = getSupabaseClient();
    if (!client) return () => {};

    const { data } = client.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });
    return () => data.subscription.unsubscribe();
  },
};
