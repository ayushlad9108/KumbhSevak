/**
 * KumbhSevak UI — Stat Card for dashboards
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, BorderRadius, Shadows, Spacing } from '../../constants/Colors';

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  color?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  compact?: boolean;
}

export function StatCard({ label, value, subtitle, color = Colors.primary, icon, trend, trendValue, compact = false }: StatCardProps) {
  return (
    <View style={[styles.card, compact && styles.compact]}>
      <View style={[styles.accent, { backgroundColor: color }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          {icon && <View style={[styles.iconWrap, { backgroundColor: `${color}18` }]}>{icon}</View>}
          <Text style={styles.label} numberOfLines={2}>{label}</Text>
        </View>
        <Text style={[styles.value, { color }]}>{value}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        {trendValue && (
          <Text style={[styles.trend, trend === 'up' ? styles.trendUp : trend === 'down' ? styles.trendDown : styles.trendNeutral]}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '—'} {trendValue}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    overflow: 'hidden',
    ...Shadows.md,
    minWidth: 130,
    flex: 1,
  },
  compact: { minWidth: 100 },
  accent: { width: 4, flexShrink: 0 },
  content: { flex: 1, padding: Spacing.md, gap: 2 },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: 2 },
  iconWrap: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium, flex: 1 },
  value: { fontSize: Typography.fontSize2XL, fontWeight: Typography.fontWeightBold },
  subtitle: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  trend: { fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightMedium, marginTop: 2 },
  trendUp: { color: Colors.success },
  trendDown: { color: Colors.error },
  trendNeutral: { color: Colors.textMuted },
});
