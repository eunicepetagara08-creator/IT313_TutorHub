
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import {
  Linking,
} from 'react-native';

import type {
  Session,
  User,
} from '@supabase/supabase-js';

import { supabase } from '@/services/supabase';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function handleAuthUrl(url: string) {
      try {
        const parsedUrl = new URL(url);

        // Handle Supabase PKCE verification.
        const code = parsedUrl.searchParams.get('code');

        if (code) {
          const { data, error } =
            await supabase.auth.exchangeCodeForSession(code);

          if (error) {
            throw error;
          }

          if (mounted) {
            setSession(data.session);
          }

          return;
        }

        // Handle token-based verification links.
        const fragment = parsedUrl.hash.startsWith('#')
          ? parsedUrl.hash.substring(1)
          : parsedUrl.hash;

        const params = new URLSearchParams(fragment);

        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');

        if (accessToken && refreshToken) {
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            throw error;
          }

          if (mounted) {
            setSession(data.session);
          }
        }

        const authError = parsedUrl.searchParams.get('error_description');

        if (authError) {
          console.error('Email verification error:', authError);
        }
      } catch (error) {
        console.error('Auth link processing error:', error);
      }
    }

    async function loadSession() {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (mounted) {
          setSession(session);
        }
      } catch (error) {
        console.error('Session loading error:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadSession();

    // Handle links received while the app is already open.
    const linkSubscription = Linking.addEventListener(
      'url',
      ({ url }) => {
        void handleAuthUrl(url);
      }
    );

    // Handle links that opened the app from a closed state.
    Linking.getInitialURL().then((url) => {
      if (url) {
        void handleAuthUrl(url);
      }
    }).catch((error) => {
      console.error('Initial link error:', error);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      linkSubscription.remove();
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    );
  }

  return context;
}
