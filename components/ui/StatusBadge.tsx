/**
 * KumbhSevak UI — Status Badge
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '../../constants/Colors';

type Status = 'verified' | 'pending' | 'rejected' | 'unverified' | 'on_duty' | 'available' | 'offline' | 'active' | 'critical' | 'high' | 'medium' | 'low' | 'open' | 'resolved' | 'closed' | string;

const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
  verified: { bg: Colors.successLight, text: Colors.success, label: 'Verified' },
  approved: { bg: Colors.successLight, text: Colors.success, label: 'Approved' },
  pending: { bg: Colors.warningLight, text: Colors.warning, label: 'Pending' },
  rejected: { bg: Colors.errorLight, text: Colors.error, label: 'Rejected' },
  unverified: { bg: '#F0F0F0', text: Colors.textMuted, label: 'Unverified' },
  on_duty: { bg: '#E8F4FD', text: '#1A5276', label: 'On Duty' },
  available: { bg: Colors.successLight, text: Colors.success, label: 'Available' },
  offline: { bg: '#F0F0F0', text: Colors.textMuted, label: 'Offline' },
  active: { bg: Colors.successLight, text: Colors.success, label: 'Active' },
  critical: { bg: Colors.errorLight, text: Colors.error, label: 'Critical' },
  high: { bg: '#FFF0E0', text: Colors.warning, label: 'High' },
  medium: { bg: '#FFFDE0', text: '#8B6914', label: 'Medium' },
  low: { bg: '#F0F8F0', text: Colors.success, label: 'Low' },
  open: { bg: Colors.warningLight, text: Colors.warning, label: 'Open' },
  resolved: { bg: Colors.successLight, text: Colors.success, label: 'Resolved' },
  closed: { bg: '#F0F0F0', text: Colors.textMuted, label: 'Closed' },
  Reported: { bg: Colors.infoLight, text: Colors.info, label: 'Reported' },
  Acknowledged: { bg: Colors.warningLight, text: Colors.warning, label: 'Acknowledged' },
  Assigned: { bg: '#E8F4FD', text: '#1A5276', label: 'Assigned' },
  'In Progress': { bg: Colors.successLight, text: Colors.success, label: 'In Progress' },
  Escalated: { bg: Colors.errorLight, text: Colors.error, label: 'Escalated' },
  Resolved: { bg: Colors.successLight, text: Colors.success, label: 'Resolved' },
  Closed: { bg: '#F0F0F0', text: Colors.textMuted, label: 'Closed' },
};

interface StatusBadgeProps {
  status: Status;
  label?: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, label, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status] ?? { bg: '#F0F0F0', text: Colors.textMuted, label: status };
  const displayLabel = label ?? config.label;

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }, size === 'sm' && styles.badgeSm]}>
      <Text style={[styles.text, { color: config.text }, size === 'sm' && styles.textSm]}>
        {displayLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingVertical: 3,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  badgeSm: {
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  text: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightSemibold,
  },
  textSm: {
    fontSize: 11,
  },
});
