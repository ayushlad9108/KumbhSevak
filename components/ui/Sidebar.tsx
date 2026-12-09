/**
 * KumbhSevak — Cultural Sidebar Navigation
 * Desktop-first sidebar with temple motif styling.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';

interface NavItem {
  icon: string;
  label: string;
  labelMr?: string;
  path: string;
  badge?: number;
}

interface SidebarProps {
  role: 'volunteer' | 'leader' | 'zonal';
  userName?: string;
  volunteerId?: string;
  unreadCount?: number;
}

const VOLUNTEER_NAV: NavItem[] = [
  { icon: '⊞', label: 'Dashboard', path: '/(volunteer)' },
  { icon: '📅', label: 'My Shifts', path: '/(volunteer)/shifts' },
  { icon: '📍', label: 'Live Map', path: '/(volunteer)/map' },
  { icon: '📚', label: 'Training', path: '/(volunteer)/training' },
  { icon: '🏆', label: 'Rewards', path: '/(volunteer)/rewards' },
  { icon: '📜', label: 'Certificates', path: '/(volunteer)/rewards' },
  { icon: '🚨', label: 'Incidents', path: '/(volunteer)/sos' },
  { icon: '👤', label: 'Profile', path: '/(volunteer)/profile' },
];

const LEADER_NAV: NavItem[] = [
  { icon: '⊞', label: 'Overview', path: '/(leader)' },
  { icon: '👥', label: 'Team', path: '/(leader)/team' },
  { icon: '📋', label: 'Tasks', path: '/(leader)/tasks' },
  { icon: '🗺️', label: 'Live Map', path: '/(leader)/map' },
  { icon: '🚨', label: 'Incidents', path: '/(leader)/incidents' },
];

const ZONAL_NAV: NavItem[] = [
  { icon: '⊞', label: 'Overview', path: '/(zonal)' },
  { icon: '🗺️', label: 'Zone Management', path: '/(zonal)/zones' },
  { icon: '📊', label: 'Analytics', path: '/(zonal)/analytics' },
  { icon: '⚡', label: 'Allocation Engine', path: '/(zonal)/allocation' },
  { icon: '🚨', label: 'Incidents', path: '/(zonal)/incidents' },
  { icon: '📄', label: 'Reports', path: '/(zonal)/analytics' },
  { icon: '🔍', label: 'Lost & Found', path: '/(zonal)/lostfound' },
];

export function Sidebar({ role, userName, volunteerId, unreadCount = 0 }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const navItems = role === 'volunteer' ? VOLUNTEER_NAV : role === 'leader' ? LEADER_NAV : ZONAL_NAV;
  const roleColor = role === 'zonal' ? Colors.primary : role === 'leader' ? '#4A2000' : Colors.sidebarBg;

  if (Platform.OS !== 'web') return null;

  return (
    <View style={[styles.sidebar, { backgroundColor: roleColor }]}>
      {/* Logo */}
      <View style={styles.logoSection}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoDevanagari}>कुं</Text>
        </View>
        <Text style={styles.logoDevanagariLarge}>कुंभसेवक</Text>
        <Text style={styles.logoEnglish}>KumbhSevak</Text>
        <Text style={styles.logoTagline}>सेवा • सुरक्षा • संरक्षण</Text>
      </View>

      {/* Decorative divider */}
      <View style={styles.divider}>
        <Text style={styles.dividerText}>❈</Text>
      </View>

      {/* Navigation */}
      <ScrollView style={styles.navScroll} showsVerticalScrollIndicator={false}>
        {navItems.map((item) => {
          const isActive = pathname === item.path || (item.path !== '/(volunteer)' && item.path !== '/(leader)' && item.path !== '/(zonal)' && pathname.startsWith(item.path));
          return (
            <TouchableOpacity
              key={item.path + item.label}
              style={[styles.navItem, isActive && styles.navItemActive]}
              onPress={() => router.push(item.path as any)}
              activeOpacity={0.75}
            >
              <Text style={styles.navIcon}>{item.icon}</Text>
              <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                {item.label}
              </Text>
              {item.badge && item.badge > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Bottom decorative strip */}
      <View style={styles.bottomStrip}>
        <Text style={styles.bottomQuote}>नाशिक कुंभमेळा 2027</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 200,
    height: '100%' as any,
    flexShrink: 0,
  },
  logoSection: {
    alignItems: 'center',
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  logoCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 2,
    borderColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  logoDevanagari: {
    fontSize: 24,
    fontWeight: Typography.fontWeightBold,
    color: Colors.accentLight,
  },
  logoDevanagariLarge: {
    fontSize: 20,
    fontWeight: Typography.fontWeightBold,
    color: '#FFF',
    letterSpacing: 1,
  },
  logoEnglish: {
    fontSize: Typography.fontSizeSM,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 2,
    textTransform: 'uppercase' as const,
  },
  logoTagline: {
    fontSize: 10,
    color: Colors.accentLight,
    marginTop: 4,
    letterSpacing: 0.5,
  },
  divider: {
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    paddingTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  dividerText: {
    color: Colors.accentLight,
    fontSize: 12,
    marginTop: -Spacing.sm - 2,
    backgroundColor: Colors.sidebarBg,
    paddingHorizontal: 4,
  },
  navScroll: { flex: 1 },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: 2,
  },
  navItemActive: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderLeftWidth: 3,
    borderLeftColor: Colors.accentLight,
  },
  navIcon: {
    fontSize: 16,
    width: 22,
    textAlign: 'center' as const,
  },
  navLabel: {
    flex: 1,
    fontSize: Typography.fontSizeSM,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: Typography.fontWeightMedium,
  },
  navLabelActive: {
    color: '#FFF',
    fontWeight: Typography.fontWeightBold,
  },
  badge: {
    backgroundColor: Colors.emergency,
    borderRadius: BorderRadius.full,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: Typography.fontWeightBold,
  },
  bottomStrip: {
    padding: Spacing.md,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  bottomQuote: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center' as const,
  },
});
