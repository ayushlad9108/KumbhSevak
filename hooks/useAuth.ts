/**
 * KumbhSevak — Auth Hook
 * Manages authentication state and user profile across the app.
 */

import { useState, useEffect, createContext, useContext } from 'react';
import type { User } from 'firebase/auth';
import { onAuthChange } from '../lib/firebase/auth';
import { fetchUserProfile } from '../lib/firebase/auth';
import type { UserProfile } from '../types';

export interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
}

export function useAuthState(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthChange(async firebaseUser => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const p = await fetchUserProfile(firebaseUser.uid);
          setProfile(p);
        } catch (e) {
          setError('Failed to load profile');
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  return { user, profile, loading, error };
}
