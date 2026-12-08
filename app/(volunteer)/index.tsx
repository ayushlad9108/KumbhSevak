/**
 * KumbhSevak — Volunteer Dashboard
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthState } from '../../hooks/useAuth';
import { getAssignmentsByVolunteer } from '../../lib/firebase/firestore';
import { getAttendanceByVolunteer } from '../../lib/firebase/firestore';
import { getRewardsByVolunteer } from '../../lib/firebase/firestore';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { APP_CONFIG, ZONES } from '../../constants/Config';
import type { Assignment, AttendanceRecord, RewardRecord } from '../../types';
import { format } from 'date-fns';

export default function VolunteerDashboard() {
  const router = useRouter();
  const { user, profile } = useAuthState();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function loadData() {
    if (!user) return;
    try {
      const [assgns, attnd, rewards] = await Promise.all([
        getAssignmentsByVolunteer(user.uid),
        getAttendanceByVolunteer(user.uid),
        getRewardsByVolunteer(user.uid),
      ]);
      setAssignments(assgns);
      setAttendance(attnd);
      setPoints(rewards.reduce((sum, r) => sum + r.points, 0));
    } catch (e) {
      console.error('Dashboard load error', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { loadData(); }, [user]);

  const onRefresh = () => { setRefreshing(true); loadData(); };

  const upcomingShifts = assignments
    .filter(a => a.status === 'assigned' || a.status === 'confirmed')
    .slice(0, 3);

  const currentDuty = assignments.find(a => a.status === 'on_duty');

  const zone = profile?.assignedZone ? ZONES.find(z => z.id === profile.assignedZone) : null;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {APP_CONFIG.demoMode && <DemoBanner />}
      <ScrollView
        style={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.name} numberOfLines={1}>{profile?.fullName ?? 'Volunteer'}</Text>
            {profile?.volunteerId && <Text style={styles.volunteerId}>ID: {profile.volunteerId}</Text>}
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.sosBtn} onPress={() => router.push('/(volunteer)/sos')}>
              <Text style={styles.sosBtnText}>🆘 SOS</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.notifBtn}>
              <Text style={styles.notifIcon}>🔔</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Verification Alert */}
        {profile?.verificationStatus !== 'approved' && (
          <View style={[styles.alertBanner, profile?.verificationStatus === 'pending' ? styles.alertPending : styles.alertUnverified]}>
            <Text style={styles.alertText}>
              {profile?.verificationStatus === 'pending'
                ? '⏳ Identity verification is in progress. Some features are limited until approval.'
                : '📋 Complete your registration and submit identity documents for verification.'}
            </Text>
          </View>
        )}

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <StatChip label="Shifts Done" value={attendance.length.toString()} icon="✅" color={Colors.success} />
          <StatChip label="Points" value={points.toString()} icon="⭐" color={Colors.secondary} />
          <StatChip label="Upcoming" value={upcomingShifts.length.toString()} icon="📅" color={Colors.primary} />
        </View>

        {/* Current Status */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Current Status</Text>
          <View style={styles.statusRow}>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Verification</Text>
              <StatusBadge status={profile?.verificationStatus ?? 'unverified'} />
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Duty</Text>
              <StatusBadge status={currentDuty ? 'on_duty' : 'available'} />
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Zone</Text>
              <Text style={styles.statusValue} numberOfLines={1}>{zone?.name ?? 'Not assigned'}</Text>
            </View>
          </View>
        </Card>

        {/* Current Duty */}
        {currentDuty && (
          <Card style={styles.section}>
            <View style={styles.dutyHeader}>
              <Text style={styles.sectionTitle}>🟢 On Duty Now</Text>
              <StatusBadge status="on_duty" />
            </View>
            <Text style={styles.dutyZone}>{ZONES.find(z => z.id === currentDuty.zoneId)?.name ?? currentDuty.zoneId}</Text>
            <Text style={styles.dutyRole}>{currentDuty.role}</Text>
            <Text style={styles.dutyTime}>{currentDuty.shiftType} shift · {currentDuty.date}</Text>
            <TouchableOpacity style={styles.locationBtn} onPress={() => router.push('/(volunteer)/map')}>
              <Text style={styles.locationBtnText}>📍 View Location</Text>
            </TouchableOpacity>
          </Card>
        )}

        {/* Upcoming Shifts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Shifts</Text>
            <TouchableOpacity onPress={() => router.push('/(volunteer)/shifts')}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>
          {upcomingShifts.length === 0 ? (
            <EmptyState icon="📅" title="No upcoming shifts" description="Your assigned shifts will appear here." actionLabel="View Schedule" onAction={() => router.push('/(volunteer)/shifts')} />
          ) : (
            upcomingShifts.map(shift => (
              <ShiftCard key={shift.id} shift={shift} />
            ))
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <ActionTile icon="📷" label="Scan QR" subtitle="Check in / out" onPress={() => router.push('/(volunteer)/attendance')} color="#FBE9E0" />
            <ActionTile icon="📍" label="My Location" subtitle="Share location" onPress={() => router.push('/(volunteer)/map')} color="#E3F2FD" />
            <ActionTile icon="📚" label="Training" subtitle="Complete modules" onPress={() => router.push('/(volunteer)/training')} color="#F3E5F5" />
            <ActionTile icon="🆘" label="Emergency" subtitle="Report incident" onPress={() => router.push('/(volunteer)/sos')} color={Colors.emergencyLight} />
          </View>
        </View>

        <View style={{ height: Spacing['3xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatChip({ label, value, icon, color }: { label: string; value: string; icon: string; color: string }) {
  return (
    <View style={[statStyles.chip, { borderColor: color + '40' }]}>
      <Text style={statStyles.icon}>{icon}</Text>
      <Text style={[statStyles.value, { color }]}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  chip: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: Colors.surface, borderWidth: 1, gap: 2 },
  icon: { fontSize: 20 },
  value: { fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold },
  label: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
});

function ShiftCard({ shift }: { shift: Assignment }) {
  const zone = ZONES.find(z => z.id === shift.zoneId);
  return (
    <View style={shiftStyles.card}>
      <View style={[shiftStyles.accent, { backgroundColor: zone?.color ?? Colors.primary }]} />
      <View style={shiftStyles.content}>
        <Text style={shiftStyles.role}>{shift.role}</Text>
        <Text style={shiftStyles.zone}>{zone?.name ?? shift.zoneId}</Text>
        <Text style={shiftStyles.time}>{shift.date} · {shift.shiftType} shift</Text>
      </View>
      <StatusBadge status={shift.status === 'assigned' ? 'pending' : 'active'} size="sm" />
    </View>
  );
}

const shiftStyles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, marginBottom: Spacing.sm, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  accent: { width: 4 },
  content: { flex: 1, padding: Spacing.md, gap: 2 },
  role: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightSemibold, color: Colors.textPrimary },
  zone: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  time: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
});

function ActionTile({ icon, label, subtitle, onPress, color }: { icon: string; label: string; subtitle: string; onPress: () => void; color: string }) {
  return (
    <TouchableOpacity style={[actionStyles.tile, { backgroundColor: color }]} onPress={onPress} activeOpacity={0.8}>
      <Text style={actionStyles.icon}>{icon}</Text>
      <Text style={actionStyles.label}>{label}</Text>
      <Text style={actionStyles.subtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

const actionStyles = StyleSheet.create({
  tile: { flex: 1, padding: Spacing.md, borderRadius: BorderRadius.md, alignItems: 'center', gap: 4, minWidth: '45%' },
  icon: { fontSize: 28 },
  label: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, textAlign: 'center' },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerLeft: { flex: 1 },
  greeting: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  name: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  volunteerId: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  sosBtn: { backgroundColor: Colors.emergency, paddingVertical: 6, paddingHorizontal: 12, borderRadius: BorderRadius.full },
  sosBtnText: { color: '#FFF', fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightBold },
  notifBtn: { padding: Spacing.xs },
  notifIcon: { fontSize: 20 },
  alertBanner: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm },
  alertPending: { backgroundColor: Colors.warningLight },
  alertUnverified: { backgroundColor: Colors.infoLight },
  alertText: { fontSize: Typography.fontSizeXS, color: Colors.textSecondary, lineHeight: 18 },
  statsRow: { flexDirection: 'row', gap: Spacing.sm, padding: Spacing.md },
  section: { marginHorizontal: Spacing.md, marginBottom: Spacing.md },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, flex: 1 },
  seeAll: { color: Colors.primary, fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium },
  statusRow: { flexDirection: 'row', gap: Spacing.sm },
  statusItem: { flex: 1, gap: 4 },
  statusLabel: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  statusValue: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, color: Colors.textPrimary },
  dutyCard: { backgroundColor: Colors.successLight, borderLeftWidth: 4, borderLeftColor: Colors.success, padding: 0 },
  dutyHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  dutyZone: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.dark },
  dutyRole: { fontSize: Typography.fontSizeMD, color: Colors.textSecondary },
  dutyTime: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, marginTop: 4 },
  locationBtn: { marginTop: Spacing.sm, alignSelf: 'flex-start', borderWidth: 1, borderColor: Colors.success, paddingVertical: 4, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full },
  locationBtnText: { color: Colors.success, fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
});
