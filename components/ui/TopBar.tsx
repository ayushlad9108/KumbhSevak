/**
 * KumbhSevak — Top Navigation Bar
 * Shows event title, notifications, user profile.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';

interface TopBarProps {
  userName?: string;
  role?: string;
  unreadCount?: number;
  onNotifications?: () => void;
  onProfile?: () => void;
  onSOS?: () => void;
}

export function TopBar({ userName, role, unreadCount = 0, onNotifications, onProfile, onSOS }: TopBarProps) {
  return (
    <View style={styles.topBar}>
      {/* Event Title */}
      <View style={styles.titleSection}>
        <Text style={styles.titleDecoLeft}>॥</Text>
        <View style={styles.titleCenter}>
          <Text style={styles.titleDevanagari}>नाशिक कुंभमेळा 2027</Text>
          <Text style={styles.titleTagline}>Together for a Safe & Spiritual Kumbh</Text>
        </View>
        <Text style={styles.titleDecoRight}>॥</Text>
      </View>

      {/* Right section */}
      <View style={styles.rightSection}>
        {/* SOS Button */}
        {role === 'volunteer' && (
          <TouchableOpacity style={styles.sosButton} onPress={onSOS} activeOpacity={0.85}>
            <Text style={styles.sosText}>🆘 SOS</Text>
          </TouchableOpacity>
        )}

        {/* Notifications */}
        <TouchableOpacity style={styles.notifBtn} onPress={onNotifications} activeOpacity={0.8}>
          <Text style={styles.notifIcon}>🔔</Text>
          {unreadCount > 0 && (
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* User Profile */}
        <TouchableOpacity style={styles.profileBtn} onPress={onProfile} activeOpacity={0.85}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{userName?.[0] ?? 'U'}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName} numberOfLines={1}>{userName ?? 'User'}</Text>
            <Text style={styles.profileRole}>{role === 'volunteer' ? 'Volunteer' : role === 'leader' ? 'Group Leader' : 'Zonal Head'} ▾</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  titleSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  titleDecoLeft: { fontSize: 18, color: Colors.accent, fontWeight: Typography.fontWeightBold },
  titleDecoRight: { fontSize: 18, color: Colors.accent, fontWeight: Typography.fontWeightBold },
  titleCenter: { alignItems: 'center' },
  titleDevanagari: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  titleTagline: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    letterSpacing: 0.3,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  sosButton: {
    backgroundColor: Colors.emergency,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: BorderRadius.md,
  },
  sosText: {
    color: '#FFF',
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightBold,
    letterSpacing: 0.5,
  },
  notifBtn: {
    position: 'relative',
    padding: Spacing.sm,
  },
  notifIcon: { fontSize: 20 },
  notifBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: Colors.emergency,
    borderRadius: BorderRadius.full,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  notifBadgeText: { fontSize: 9, color: '#FFF', fontWeight: Typography.fontWeightBold },
  profileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceWarm,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightBold,
  },
  profileInfo: {},
  profileName: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightSemibold,
    color: Colors.textPrimary,
    maxWidth: 100,
  },
  profileRole: {
    fontSize: 10,
    color: Colors.textMuted,
  },
});
