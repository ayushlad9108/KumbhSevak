/**
 * KumbhSevak — Zonal Analytics Dashboard
 * Uses recharts for web and simplified native charts.
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { ZONES } from '../../constants/Config';
import { DEMO_VOLUNTEERS, DEMO_INCIDENTS } from '../../constants/DemoData';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line,
} from '../../lib/recharts';

const STAFFING_DATA = ZONES.map(z => ({
  name: z.name.split(' ')[0],
  required: z.capacity,
  assigned: Math.floor(z.capacity * (0.7 + Math.random() * 0.25)),
  color: z.color,
}));

const SHIFT_DATA = [
  { shift: 'Morning', volunteers: 85, name: 'Morning' },
  { shift: 'Afternoon', volunteers: 72, name: 'Afternoon' },
  { shift: 'Night', volunteers: 54, name: 'Night' },
];

const ROLE_DATA = [
  { name: 'Crowd Mgmt', value: 35, color: Colors.primary },
  { name: 'Help Desk', value: 20, color: Colors.secondary },
  { name: 'Transport', value: 12, color: Colors.accent },
  { name: 'Medical', value: 15, color: Colors.emergency },
  { name: 'Sanitation', value: 10, color: Colors.success },
  { name: 'Others', value: 8, color: Colors.info },
];

const INCIDENT_TREND = [
  { day: 'D1', incidents: 2 },
  { day: 'D2', incidents: 4 },
  { day: 'D3', incidents: 3 },
  { day: 'D4', incidents: 7 },
  { day: 'D5', incidents: 5 },
  { day: 'D6', incidents: 2 },
  { day: 'D7', incidents: 3 },
];

export default function AnalyticsScreen() {
  const [tab, setTab] = useState<'staffing' | 'incidents' | 'volunteers'>('staffing');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Analytics Dashboard</Text>
        <Text style={{display:"none"}}>⚠️ Demo Data</Text>
      </View>

      <View style={styles.tabs}>
        {(['staffing', 'incidents', 'volunteers'] as const).map(t => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {tab === 'staffing' && (
          <View style={styles.content}>
            <ChartCard title="Zone-wise Staffing" subtitle="Required vs. Assigned volunteers per zone">
              {Platform.OS === 'web' && BarChart ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={STAFFING_DATA} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8DFD0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: Colors.textMuted }} />
                    <YAxis tick={{ fontSize: 11, fill: Colors.textMuted }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="required" fill={Colors.border} name="Required" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="assigned" fill={Colors.primary} name="Assigned" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <NativeBarChart data={STAFFING_DATA.map(d => ({ label: d.name, value: d.assigned, max: d.required, color: d.color }))} />
              )}
            </ChartCard>

            <ChartCard title="Shift-wise Attendance" subtitle="Volunteers per shift">
              {Platform.OS === 'web' && BarChart ? (
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={SHIFT_DATA} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8DFD0" />
                    <XAxis dataKey="shift" tick={{ fontSize: 11, fill: Colors.textMuted }} />
                    <YAxis tick={{ fontSize: 11, fill: Colors.textMuted }} />
                    <Tooltip />
                    <Bar dataKey="volunteers" fill={Colors.secondary} name="Volunteers" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <NativeBarChart data={SHIFT_DATA.map(d => ({ label: d.name, value: d.volunteers, max: 100, color: Colors.secondary }))} />
              )}
            </ChartCard>
          </View>
        )}

        {tab === 'incidents' && (
          <View style={styles.content}>
            <ChartCard title="Incident Trend (Last 7 Days)" subtitle="Daily incident reports">
              {Platform.OS === 'web' && LineChart ? (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={INCIDENT_TREND} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8DFD0" />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: Colors.textMuted }} />
                    <YAxis tick={{ fontSize: 11, fill: Colors.textMuted }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="incidents" stroke={Colors.emergency} strokeWidth={2} dot={{ fill: Colors.emergency }} name="Incidents" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <NativeBarChart data={INCIDENT_TREND.map(d => ({ label: d.day, value: d.incidents, max: 10, color: Colors.emergency }))} />
              )}
            </ChartCard>

            <ChartCard title="Incident Category Breakdown" subtitle="Types of incidents reported">
              <View style={styles.categoryList}>
                {DEMO_INCIDENTS.reduce((acc: Record<string, number>, inc) => {
                  acc[inc.category] = (acc[inc.category] ?? 0) + 1;
                  return acc;
                }, {}) &&
                  Object.entries(DEMO_INCIDENTS.reduce((acc: Record<string, number>, inc) => { acc[inc.category] = (acc[inc.category] ?? 0) + 1; return acc; }, {})).map(([cat, count]) => (
                    <View key={cat} style={styles.categoryRow}>
                      <Text style={styles.categoryLabel}>{cat.replace('_', ' ')}</Text>
                      <View style={styles.categoryBarBg}>
                        <View style={[styles.categoryBarFill, { width: `${(count / DEMO_INCIDENTS.length) * 100}%`, backgroundColor: Colors.emergency }]} />
                      </View>
                      <Text style={styles.categoryCount}>{count}</Text>
                    </View>
                  ))
                }
              </View>
            </ChartCard>
          </View>
        )}

        {tab === 'volunteers' && (
          <View style={styles.content}>
            <ChartCard title="Role Distribution" subtitle="Volunteers per operational role">
              {Platform.OS === 'web' && PieChart ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={ROLE_DATA} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {ROLE_DATA.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <NativeBarChart data={ROLE_DATA.map(d => ({ label: d.name, value: d.value, max: 40, color: d.color }))} />
              )}
            </ChartCard>

            <ChartCard title="Volunteer Stats Summary" subtitle="Overall volunteer metrics (demo)">
              {[
                { label: 'Total Registered', value: DEMO_VOLUNTEERS.length.toString() },
                { label: 'Verified', value: `${Math.round(DEMO_VOLUNTEERS.length * 0.88)} (88%)` },
                { label: 'Currently On Duty', value: DEMO_VOLUNTEERS.filter(v => v.status === 'on_duty').length.toString() },
                { label: 'Available for Assignment', value: DEMO_VOLUNTEERS.filter(v => v.status === 'available').length.toString() },
                { label: 'Languages Supported', value: 'EN, HI, MR' },
              ].map(item => (
                <View key={item.label} style={styles.statRow}>
                  <Text style={styles.statLabel}>{item.label}</Text>
                  <Text style={styles.statValue}>{item.value}</Text>
                </View>
              ))}
            </ChartCard>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <View style={chartStyles.card}>
      <Text style={chartStyles.title}>{title}</Text>
      <Text style={chartStyles.subtitle}>{subtitle}</Text>
      {children}
    </View>
  );
}

function NativeBarChart({ data }: { data: { label: string; value: number; max: number; color: string }[] }) {
  return (
    <View style={nativeChartStyles.container}>
      {data.map((item, i) => (
        <View key={i} style={nativeChartStyles.row}>
          <Text style={nativeChartStyles.label} numberOfLines={1}>{item.label}</Text>
          <View style={nativeChartStyles.barBg}>
            <View style={[nativeChartStyles.barFill, { width: `${Math.min(100, (item.value / item.max) * 100)}%`, backgroundColor: item.color }]} />
          </View>
          <Text style={nativeChartStyles.value}>{item.value}</Text>
        </View>
      ))}
    </View>
  );
}

const nativeChartStyles = StyleSheet.create({
  container: { gap: Spacing.sm, paddingTop: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  label: { width: 70, fontSize: Typography.fontSizeXS, color: Colors.textSecondary },
  barBg: { flex: 1, height: 14, backgroundColor: Colors.border, borderRadius: 7 },
  barFill: { height: 14, borderRadius: 7 },
  value: { width: 30, fontSize: Typography.fontSizeXS, color: Colors.textMuted, textAlign: 'right' },
});

const chartStyles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.md, shadowColor: '#1C1008', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 3 },
  title: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  subtitle: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, marginBottom: Spacing.md },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.dark, borderBottomWidth: 1, borderBottomColor: '#1A2A26' },
  headerTitle: { flex: 1, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  demoTag: { fontSize: Typography.fontSizeXS, color: '#FFD600', backgroundColor: 'rgba(255,214,0,0.15)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  tabs: { flexDirection: 'row', backgroundColor: Colors.dark, borderBottomWidth: 1, borderBottomColor: '#1A2A26' },
  tab: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: Colors.accent },
  tabText: { fontSize: Typography.fontSizeSM, color: 'rgba(255,255,255,0.4)', fontWeight: Typography.fontWeightMedium },
  tabTextActive: { color: Colors.accent, fontWeight: Typography.fontWeightBold },
  scroll: { flex: 1 },
  content: { padding: Spacing.md },
  categoryList: { gap: Spacing.sm },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  categoryLabel: { width: 90, fontSize: Typography.fontSizeXS, color: Colors.textSecondary, textTransform: 'capitalize' },
  categoryBarBg: { flex: 1, height: 12, backgroundColor: Colors.border, borderRadius: 6 },
  categoryBarFill: { height: 12, borderRadius: 6 },
  categoryCount: { width: 20, textAlign: 'right', fontSize: Typography.fontSizeXS, color: Colors.textMuted, fontWeight: Typography.fontWeightBold },
  statRow: { flexDirection: 'row', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  statLabel: { flex: 1, fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  statValue: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
});
