/**
 * KumbhSevak — Zonal Head Command Center
 * Premium government-grade operations dashboard.
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthState } from '../../hooks/useAuth';
import { getAllUsers, getAllIncidents } from '../../lib/firebase/firestore';
import { signOutUser } from '../../lib/firebase/auth';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { ZONES, APP_CONFIG } from '../../constants/Config';
import { DEMO_VOLUNTEERS, DEMO_INCIDENTS, DEMO_STAFFING } from '../../constants/DemoData';

import { confirmAction } from '../../components/ui/ConfirmDialog';

export default function ZonalCommandCenter() {
  const router = useRouter();
  const { user, profile } = useAuthState();

  async function handleSignOut() {
    confirmAction('Sign Out', 'Are you sure you want to sign out?', async () => {
      await signOutUser();
      router.replace('/(auth)/login');
    });
  }
  const [refreshing, setRefreshing] = useState(false);
  const [userCount, setUserCount] = useState({ total: 0, verified: 0 });
  const [incidentCount, setIncidentCount] = useState({ open: 0, resolved: 0 });

  async function loadLiveData() {
    try {
      const users = await getAllUsers();
      const verified = users.filter(u => u.verificationStatus === 'approved').length;
      setUserCount({ total: users.length, verified });
      const incidents = await getAllIncidents();
      const open = incidents.filter(i => i.status !== 'Resolved' && i.status !== 'Closed').length;
      setIncidentCount({ open, resolved: incidents.length - open });
    } catch {}
    finally { setRefreshing(false); }
  }

  useEffect(() => { loadLiveData(); }, [user]);

  // Use demo data for dashboard display
  const totalVolunteers = DEMO_VOLUNTEERS.length;
  const onDuty = DEMO_VOLUNTEERS.filter(v => v.status === 'on_duty').length;
  const available = DEMO_VOLUNTEERS.filter(v => v.status === 'available').length;
  const demoIncidents = DEMO_INCIDENTS;
  const openIncidents = demoIncidents.filter(i => i.status !== 'Resolved').length;

  const shortageZones = DEMO_STAFFING.zones.filter(z => {
    const zone = ZONES.find(zz => zz.id === z.zoneId);
    return zone && z.assigned < zone.capacity * 0.85;
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {APP_CONFIG.demoMode && <DemoBanner />}

      {/* Command Header */}
      <View style={styles.commandHeader}>
        <View>
          <Text style={styles.commandLabel}>ZONAL COMMAND CENTER</Text>
          <Text style={styles.commandTitle}>Nashik Kumbh Mela 2027</Text>
          <Text style={styles.commandSubtitle}>{profile?.fullName ?? 'Zonal Head'}</Text>
        </View>
        <View style={styles.commandRight}>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
          <TouchableOpacity
            style={styles.signOutBtn}
            onPress={handleSignOut}
          >
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadLiveData(); }} tintColor={Colors.accent} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Alert Banner — Shortage */}
        {shortageZones.length > 0 && (
          <TouchableOpacity style={styles.alertBanner} onPress={() => router.push('/(zonal)/allocation')} activeOpacity={0.8}>
            <Text style={styles.alertIcon}>⚠️</Text>
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>Staffing Shortage Detected</Text>
              <Text style={styles.alertBody}>{shortageZones.length} zone(s) below required staffing. Tap to review allocation.</Text>
            </View>
            <Text style={styles.alertArrow}>→</Text>
          </TouchableOpacity>
        )}

        {/* Primary Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.statsLabel}>VOLUNTEER OVERVIEW · DEMO</Text>
          <View style={styles.statsGrid}>
            <StatCard label="Total Registered" value={totalVolunteers} color={Colors.dark} />
            <StatCard label="Verified" value={Math.round(totalVolunteers * 0.88)} color={Colors.success} />
            <StatCard label="On Duty" value={onDuty} color={Colors.secondary} />
            <StatCard label="Available" value={available} color={Colors.info} />
          </View>
        </View>

        {/* Incident Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.statsLabel}>INCIDENT OVERVIEW · DEMO</Text>
          <View style={styles.statsGrid}>
            <StatCard label="Open Incidents" value={openIncidents} color={openIncidents > 2 ? Colors.emergency : Colors.warning} />
            <StatCard label="Resolved Today" value={1} color={Colors.success} />
            <StatCard label="Total Cases" value={demoIncidents.length} color={Colors.textMuted} />
            <StatCard label="Avg Response" value="4 min" color={Colors.info} />
          </View>
        </View>

        {/* Zone Staffing Overview */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Zone Staffing Status</Text>
            <Text style={styles.demoTag}>⚠️ Demo</Text>
          </View>
          {ZONES.map(z => {
            const staffing = DEMO_STAFFING.zones.find(s => s.zoneId === z.id);
            const pct = staffing ? Math.round((staffing.assigned / z.capacity) * 100) : 0;
            const shortage = staffing ? Math.max(0, z.capacity - staffing.assigned) : z.capacity;
            return (
              <View key={z.id} style={styles.zoneRow}>
                <View style={[styles.zoneColorBar, { backgroundColor: z.color }]} />
                <View style={styles.zoneInfo}>
                  <View style={styles.zoneNameRow}>
                    <Text style={styles.zoneName}>{z.name}</Text>
                    {shortage > 0 && <Text style={styles.shortageTag}>-{shortage}</Text>}
                  </View>
                  <View style={styles.zoneBarBg}>
                    <View style={[styles.zoneBarFill, { width: `${pct}%`, backgroundColor: pct < 85 ? Colors.warning : Colors.success }]} />
                  </View>
                  <Text style={styles.zoneMeta}>{staffing?.assigned ?? 0}/{z.capacity} · {pct}%</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Active Incidents */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Incidents</Text>
            <TouchableOpacity onPress={() => router.push('/(zonal)/incidents')}>
              <Text style={styles.seeAll}>Manage →</Text>
            </TouchableOpacity>
          </View>
          {demoIncidents.filter(i => i.status !== 'Resolved').slice(0, 4).map((inc, i) => (
            <View key={i} style={[styles.incidentCard, inc.severity === 'critical' && styles.incidentCardCritical]}>
              <View style={styles.incidentLeft}>
                <Text style={styles.incidentId}>{inc.incidentId}</Text>
                <Text style={styles.incidentCategory}>{inc.category.replace('_', ' ')}</Text>
                <Text style={styles.incidentDesc} numberOfLines={1}>{inc.description}</Text>
              </View>
              <View style={styles.incidentRight}>
                <StatusBadge status={inc.status as string} size="sm" />
                <StatusBadge status={inc.severity} size="sm" />
              </View>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Operations</Text>
          <View style={styles.opsGrid}>
            <OpsButton icon="⚡" label="Volunteer Allocation" desc="Run recommendation engine" onPress={() => router.push('/(zonal)/allocation')} color="#8B321F" />
            <OpsButton icon="📊" label="Analytics" desc="View charts & reports" onPress={() => router.push('/(zonal)/analytics')} color="#243A35" />
            <OpsButton icon="🔮" label="What-If Simulation" desc="Simulate scenarios" onPress={() => router.push('/(zonal)/simulation')} color="#4A235A" />
            <OpsButton icon="🔍" label="Lost & Found" desc="Manage missing persons" onPress={() => router.push('/(zonal)/lostfound')} color="#1A5276" />
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function OpsButton({ icon, label, desc, onPress, color }: { icon: string; label: string; desc: string; onPress: () => void; color: string }) {
  return (
    <TouchableOpacity style={[styles.opsBtn, { backgroundColor: color }]} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.opsBtnIcon}>{icon}</Text>
      <Text style={styles.opsBtnLabel}>{label}</Text>
      <Text style={styles.opsBtnDesc}>{desc}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0D1A17' },
  commandHeader: { backgroundColor: Colors.dark, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#1A2A26' },
  commandLabel: { fontSize: 10, color: Colors.accent, fontWeight: Typography.fontWeightBold, letterSpacing: 2 },
  commandTitle: { fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  commandSubtitle: { fontSize: Typography.fontSizeSM, color: 'rgba(255,255,255,0.6)' },
  commandRight: { alignItems: 'flex-end', gap: Spacing.sm },
  signOutBtn: { backgroundColor: 'rgba(255,255,255,0.1)', paddingVertical: 4, paddingHorizontal: 10, borderRadius: BorderRadius.full },
  signOutText: { color: 'rgba(255,255,255,0.7)', fontSize: Typography.fontSizeXS },
  liveIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(45,122,79,0.3)', paddingVertical: 5, paddingHorizontal: 10, borderRadius: BorderRadius.full },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  liveText: { fontSize: Typography.fontSizeXS, color: Colors.success, fontWeight: Typography.fontWeightBold, letterSpacing: 1 },
  scroll: { flex: 1 },
  alertBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#5C1F12', margin: Spacing.md, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm, borderWidth: 1, borderColor: Colors.secondary + '60' },
  alertIcon: { fontSize: 20 },
  alertContent: { flex: 1 },
  alertTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.secondary },
  alertBody: { fontSize: Typography.fontSizeSM, color: 'rgba(255,255,255,0.7)' },
  alertArrow: { color: Colors.secondary, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold },
  statsSection: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
  statsLabel: { fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: Typography.fontWeightBold, letterSpacing: 1, marginBottom: Spacing.sm },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  section: { marginHorizontal: Spacing.md, marginTop: Spacing.lg },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle: { flex: 1, fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  demoTag: { fontSize: Typography.fontSizeXS, color: '#FFD600', backgroundColor: 'rgba(255,214,0,0.15)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  seeAll: { color: Colors.accent, fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium },
  zoneRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: '#1A2A26' },
  zoneColorBar: { width: 4, height: 40, borderRadius: 2 },
  zoneInfo: { flex: 1, gap: 4 },
  zoneNameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  zoneName: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightSemibold, color: Colors.textOnDark },
  shortageTag: { fontSize: Typography.fontSizeXS, color: Colors.emergency, fontWeight: Typography.fontWeightBold, backgroundColor: Colors.emergencyLight, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  zoneBarBg: { height: 5, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3 },
  zoneBarFill: { height: 5, borderRadius: 3 },
  zoneMeta: { fontSize: Typography.fontSizeXS, color: 'rgba(255,255,255,0.5)' },
  incidentCard: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', marginBottom: Spacing.sm, gap: Spacing.sm },
  incidentCardCritical: { borderColor: Colors.emergency + '60', backgroundColor: 'rgba(204,26,26,0.1)' },
  incidentLeft: { flex: 1, gap: 2 },
  incidentId: { fontSize: Typography.fontSizeXS, color: 'rgba(255,255,255,0.4)', fontWeight: Typography.fontWeightMedium },
  incidentCategory: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark, textTransform: 'capitalize' },
  incidentDesc: { fontSize: Typography.fontSizeSM, color: 'rgba(255,255,255,0.6)' },
  incidentRight: { gap: 4, alignItems: 'flex-end' },
  opsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  opsBtn: { width: '48%', flexGrow: 1, padding: Spacing.lg, borderRadius: BorderRadius.md, gap: 6, minHeight: 110 },
  opsBtnIcon: { fontSize: 28 },
  opsBtnLabel: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  opsBtnDesc: { fontSize: Typography.fontSizeXS, color: 'rgba(255,255,255,0.6)', lineHeight: 16 },
});
