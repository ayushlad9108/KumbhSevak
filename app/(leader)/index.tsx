/**
 * KumbhSevak — Group Leader Overview Dashboard
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthState } from '../../hooks/useAuth';
import { getUsersByGroup, getIncidentsByLeader } from '../../lib/firebase/firestore';
import { signOutUser } from '../../lib/firebase/auth';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { APP_CONFIG, ZONES } from '../../constants/Config';
import { DEMO_VOLUNTEERS, DEMO_INCIDENTS } from '../../constants/DemoData';
import type { UserProfile, Incident } from '../../types';

import { confirmAction } from '../../components/ui/ConfirmDialog';

export default function LeaderOverview() {
  const router = useRouter();
  const { user, profile } = useAuthState();

  async function handleSignOut() {
    confirmAction('Sign Out', 'Are you sure you want to sign out?', async () => {
      await signOutUser();
      router.replace('/(auth)/login');
    });
  }
  const [teamMembers, setTeamMembers] = useState<UserProfile[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Use demo data for display
  const demoVolunteers = DEMO_VOLUNTEERS.filter(v => v.group === 'group_ramkund_1');
  const demoIncidents = DEMO_INCIDENTS.slice(0, 3);

  async function loadData() {
    if (!user || !profile?.assignedGroup) {
      setRefreshing(false);
      return;
    }
    try {
      const [members, incs] = await Promise.all([
        getUsersByGroup(profile.assignedGroup),
        getIncidentsByLeader(user.uid),
      ]);
      setTeamMembers(members);
      setIncidents(incs);
    } catch {}
    finally { setRefreshing(false); }
  }

  useEffect(() => { loadData(); }, [user]);

  const onDutyCount = demoVolunteers.filter(v => v.status === 'on_duty').length;
  const availableCount = demoVolunteers.filter(v => v.status === 'available').length;
  const activeIncidents = demoIncidents.filter(i => i.status !== 'Resolved' && i.status !== ('Closed' as string)).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {APP_CONFIG.demoMode && <DemoBanner />}
      <View style={styles.header}>
        <View>
          <Text style={styles.role}>Group Leader</Text>
          <Text style={styles.name}>{profile?.fullName ?? 'Leader'}</Text>
        </View>
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={handleSignOut}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={Colors.dark} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard label="Total Team" value={demoVolunteers.length} icon={<Text>👥</Text>} color={Colors.dark} />
          <StatCard label="On Duty" value={onDutyCount} icon={<Text>🟢</Text>} color={Colors.success} />
          <StatCard label="Available" value={availableCount} icon={<Text>✅</Text>} color={Colors.info} />
          <StatCard label="Active Incidents" value={activeIncidents} icon={<Text>🚨</Text>} color={activeIncidents > 0 ? Colors.emergency : Colors.textMuted} />
        </View>

        {/* Zone Assignment */}
        {profile?.assignedZone && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Assigned Zone</Text>
            {(() => {
              const zone = ZONES.find(z => z.id === profile.assignedZone);
              return zone ? (
                <View style={[styles.zoneCard, { borderLeftColor: zone.color }]}>
                  <Text style={styles.zoneName}>{zone.name}</Text>
                  <Text style={styles.zoneCapacity}>Capacity: {zone.capacity} volunteers</Text>
                  <View style={styles.zoneFillBar}>
                    <View style={[styles.zoneFill, { width: `${(onDutyCount / zone.capacity) * 100}%`, backgroundColor: zone.color }]} />
                  </View>
                  <Text style={styles.zoneFillText}>{onDutyCount}/{zone.capacity} on duty</Text>
                </View>
              ) : null;
            })()}
          </Card>
        )}

        {/* Team Overview */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Team Members</Text>
            <Text style={styles.demoTag}>⚠️ Demo</Text>
          </View>
          {demoVolunteers.slice(0, 6).map((v, i) => (
            <View key={i} style={styles.memberRow}>
              <View style={styles.memberAvatar}>
                <Text style={styles.memberAvatarText}>{v.name[0]}</Text>
              </View>
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{v.name}</Text>
                <Text style={styles.memberSkills}>{v.skills.slice(0, 2).join(', ')}</Text>
              </View>
              <StatusBadge status={v.status === 'on_duty' ? 'on_duty' : 'available'} size="sm" />
            </View>
          ))}
          <TouchableOpacity style={styles.viewAllBtn}>
            <Text style={styles.viewAllText}>View all {demoVolunteers.length} team members →</Text>
          </TouchableOpacity>
        </Card>

        {/* Active Incidents */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Incidents</Text>
            <Text style={styles.demoTag}>⚠️ Demo</Text>
          </View>
          {demoIncidents.filter(i => i.status !== 'Resolved').map((inc, i) => (
            <View key={i} style={[styles.incidentRow, inc.severity === 'critical' && styles.incidentCritical]}>
              <View style={styles.incidentLeft}>
                <Text style={styles.incidentId}>{inc.incidentId}</Text>
                <Text style={styles.incidentDesc} numberOfLines={2}>{inc.description}</Text>
                <Text style={styles.incidentMeta}>Reported by: {inc.reportedBy}</Text>
              </View>
              <View style={styles.incidentRight}>
                <StatusBadge status={inc.status as string} size="sm" />
                <StatusBadge status={inc.severity} size="sm" />
              </View>
            </View>
          ))}
        </Card>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionRow}>
            <ActionButton icon="📢" label="Announce" subtitle="Send group message" />
            <ActionButton icon="📋" label="Assign Task" subtitle="Create new task" />
            <ActionButton icon="🔄" label="Reallocate" subtitle="Reassign volunteer" />
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionButton({ icon, label, subtitle }: { icon: string; label: string; subtitle: string }) {
  return (
    <TouchableOpacity style={actionStyles.btn} activeOpacity={0.8}>
      <Text style={actionStyles.icon}>{icon}</Text>
      <Text style={actionStyles.label}>{label}</Text>
      <Text style={actionStyles.subtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

const actionStyles = StyleSheet.create({
  btn: { flex: 1, backgroundColor: Colors.surfaceAlt, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', gap: 4, borderWidth: 1, borderColor: Colors.border },
  icon: { fontSize: 24 },
  label: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  subtitle: { fontSize: 10, color: Colors.textMuted, textAlign: 'center' },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.dark, borderBottomWidth: 1, borderBottomColor: '#1A2A26' },
  role: { fontSize: Typography.fontSizeXS, color: Colors.accent, fontWeight: Typography.fontWeightSemibold, textTransform: 'uppercase', letterSpacing: 1 },
  name: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  signOutBtn: { backgroundColor: 'rgba(255,255,255,0.1)', paddingVertical: 6, paddingHorizontal: 14, borderRadius: BorderRadius.full },
  signOutText: { color: Colors.textOnDark, fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightMedium },
  scroll: { flex: 1 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, padding: Spacing.md },
  section: { marginHorizontal: Spacing.md, marginBottom: Spacing.md },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, flex: 1 },
  demoTag: { fontSize: Typography.fontSizeXS, color: '#795548', backgroundColor: '#FFF8E1', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  zoneCard: { borderLeftWidth: 4, paddingLeft: Spacing.md, gap: 4 },
  zoneName: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  zoneCapacity: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  zoneFillBar: { height: 6, backgroundColor: Colors.border, borderRadius: 3, marginVertical: 4 },
  zoneFill: { height: 6, borderRadius: 3 },
  zoneFillText: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  memberRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: Spacing.md },
  memberAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.dark, alignItems: 'center', justifyContent: 'center' },
  memberAvatarText: { color: Colors.accent, fontWeight: Typography.fontWeightBold, fontSize: Typography.fontSizeMD },
  memberInfo: { flex: 1 },
  memberName: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightMedium, color: Colors.textPrimary },
  memberSkills: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  viewAllBtn: { paddingTop: Spacing.md },
  viewAllText: { color: Colors.primary, fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium },
  incidentRow: { paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border, flexDirection: 'row', gap: Spacing.md },
  incidentCritical: { backgroundColor: Colors.emergencyLight, borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm },
  incidentLeft: { flex: 1, gap: 2 },
  incidentId: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  incidentDesc: { fontSize: Typography.fontSizeSM, color: Colors.textPrimary },
  incidentMeta: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  incidentRight: { gap: 4, alignItems: 'flex-end' },
  actionRow: { flexDirection: 'row', gap: Spacing.sm },
});
