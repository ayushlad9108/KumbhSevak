/**
 * KumbhSevak — App Shell
 * Wraps content with sidebar + topbar for desktop web layout.
 * On mobile, renders without sidebar (uses bottom tabs).
 */

import React from 'react';
import { View, StyleSheet, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { Colors } from '../../constants/Colors';

interface AppShellProps {
  children: React.ReactNode;
  role: 'volunteer' | 'leader' | 'zonal';
  userName?: string;
  volunteerId?: string;
  unreadCount?: number;
  scrollable?: boolean;
}

export function AppShell({ children, role, userName, volunteerId, unreadCount = 0, scrollable = true }: AppShellProps) {
  const router = useRouter();

  if (Platform.OS !== 'web') {
    // Mobile — just render children (bottom tabs handle navigation)
    return <>{children}</>;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.shell}>
        {/* Sidebar */}
        <Sidebar role={role} userName={userName} volunteerId={volunteerId} unreadCount={unreadCount} />

        {/* Main content */}
        <View style={styles.main}>
          {/* Top bar */}
          <TopBar
            userName={userName}
            role={role}
            unreadCount={unreadCount}
            onSOS={() => router.push('/(volunteer)/sos' as any)}
            onProfile={() => role === 'volunteer' ? router.push('/(volunteer)/profile' as any) : undefined}
          />

          {/* Page content */}
          {scrollable ? (
            <ScrollView
              style={styles.content}
              contentContainerStyle={styles.contentInner}
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          ) : (
            <View style={styles.contentFull}>
              {children}
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  shell: {
    flex: 1,
    flexDirection: 'row',
  },
  main: {
    flex: 1,
    backgroundColor: Colors.background,
    overflow: 'hidden' as any,
  },
  content: {
    flex: 1,
  },
  contentFull: {
    flex: 1,
  },
  contentInner: {
    padding: 24,
    paddingBottom: 48,
  },
});
