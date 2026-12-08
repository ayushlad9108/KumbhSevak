/**
 * KumbhSevak — Root Layout
 * Handles auth state routing and global providers.
 */

import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { View, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useAuthState } from '../hooks/useAuth';
import { LoadingScreen } from '../components/ui/LoadingScreen';
import { Colors } from '../constants/Colors';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuthState();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && profile && inAuthGroup) {
      // Route to correct dashboard based on role
      if (profile.role === 'zonal') {
        router.replace('/(zonal)');
      } else if (profile.role === 'leader') {
        router.replace('/(leader)');
      } else {
        router.replace('/(volunteer)');
      }
    } else if (user && !profile && !inAuthGroup) {
      // Profile not yet loaded — stay put
    }
  }, [user, profile, loading, segments]);

  if (loading) return <LoadingScreen message="Initialising KumbhSevak..." />;

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthGuard>
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(volunteer)" />
          <Stack.Screen name="(leader)" />
          <Stack.Screen name="(zonal)" />
        </Stack>
      </AuthGuard>
    </SafeAreaProvider>
  );
}
