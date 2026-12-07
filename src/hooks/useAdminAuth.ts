import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { authService } from '../services/supabase';

export interface UseAdminAuthResult {
  session: Session | null;
  isLoading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<Session>;
  signOut: () => Promise<void>;
}

export function useAdminAuth(): UseAdminAuthResult {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const isConfigured = authService.isConfigured();

  useEffect(() => {
    let mounted = true;
    void authService.getSession().then((initialSession) => {
      if (mounted) {
        setSession(initialSession);
        setIsLoading(false);
      }
    });

    const unsubscribe = authService.onAuthStateChange((nextSession) => {
      if (mounted) {
        setSession(nextSession);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const nextSession = await authService.signIn(email, password);
    setSession(nextSession);
    return nextSession;
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setSession(null);
  }, []);

  return { session, isLoading, isConfigured, signIn, signOut };
}
