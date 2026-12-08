/**
 * KumbhSevak — Volunteer Shifts & Availability
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthState } from '../../hooks/useAuth';
import { getAssignmentsByVolunteer, submitAvailability } from '../../lib/firebase/firestore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { SHIFTS, ZONES } from '../../constants/Config';
import type { Assignment, ShiftId } from '../../types';
import { format, addDays } from 'date-fns';

export default function ShiftsScreen() {
  const { user, profile } = useAuthState();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'schedule' | 'availability'>('schedule');

  // Availability form state
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedShifts, setSelectedShifts] = useState<ShiftId[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    if (!user) return;
    try {
      const assgns = await getAssignmentsByVolunteer(user.uid);
      setAssignments(assgns);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }

  useEffect(() => { loadData(); }, [user]);

  async function handleSubmitAvailability() {
    if (!selectedDate || selectedShifts.length === 0) {
      Alert.alert('Incomplete', 'Please select a date and at least one shift.');
      return;
    }
    setSubmitting(true);
    try {
      await submitAvailability({
        volunteerUid: user!.uid,
        date: selectedDate,
        shifts: selectedShifts,
        submittedAt: new Date().toISOString(),
      });
      Alert.alert('Availability Submitted', 'Your availability has been recorded. Your group leader will assign shifts accordingly.');
      setSelectedDate('');
      setSelectedShifts([]);
    } catch {
      Alert.alert('Error', 'Failed to submit availability. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  // Generate next 10 days for availability
  const dateOptions = Array.from({ length: 10 }, (_, i) => {
    const d = addDays(new Date(), i + 1);
    return { value: format(d, 'yyyy-MM-dd'), label: format(d, 'EEE, MMM d') };
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shifts & Availability</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, tab === 'schedule' && styles.tabActive]} onPress={() => setTab('schedule')}>
          <Text style={[styles.tabText, tab === 'schedule' && styles.tabTextActive]}>My Schedule</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === 'availability' && styles.tabActive]} onPress={() => setTab('availability')}>
          <Text style={[styles.tabText, tab === 'availability' && styles.tabTextActive]}>Set Availability</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={Colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {tab === 'schedule' ? (
          <View style={styles.content}>
            {assignments.length === 0 ? (
              <EmptyState icon="📅" title="No assignments yet" description="Your assigned shifts will appear here once your group leader allocates you." />
            ) : (
              assignments.map(a => <AssignmentCard key={a.id} assignment={a} />)
            )}
          </View>
        ) : (
          <View style={styles.content}>
            <Card>
              <Text style={styles.availTitle}>Submit Your Availability</Text>
              <Text style={styles.availSubtitle}>
                Let your group leader know when you are available. They will assign shifts based on your availability and zone requirements.
              </Text>

              <Text style={styles.fieldLabel}>Select Date *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
                <View style={styles.dateRow}>
                  {dateOptions.map(d => (
                    <TouchableOpacity
                      key={d.value}
                      style={[styles.dateChip, selectedDate === d.value && styles.dateChipSelected]}
                      onPress={() => setSelectedDate(d.value)}
                    >
                      <Text style={[styles.dateChipText, selectedDate === d.value && styles.dateChipTextSelected]}>{d.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={[styles.fieldLabel, { marginTop: Spacing.lg }]}>Preferred Shifts *</Text>
              <View style={styles.shiftOptions}>
                {SHIFTS.map(s => (
                  <TouchableOpacity
                    key={s.id}
                    style={[styles.shiftOption, selectedShifts.includes(s.id as ShiftId) && styles.shiftOptionSelected]}
                    onPress={() => {
                      const id = s.id as ShiftId;
                      setSelectedShifts(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
                    }}
                  >
                    <Text style={styles.shiftOptionTime}>{s.startTime}–{s.endTime}</Text>
                    <Text style={[styles.shiftOptionLabel, selectedShifts.includes(s.id as ShiftId) && styles.shiftOptionLabelSelected]}>{s.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Button label="Submit Availability" onPress={handleSubmitAvailability} loading={submitting} fullWidth style={{ marginTop: Spacing.lg }} />
            </Card>
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function AssignmentCard({ assignment }: { assignment: Assignment }) {
  const zone = ZONES.find(z => z.id === assignment.zoneId);
  const shift = SHIFTS.find(s => s.id === assignment.shiftType);
  return (
    <View style={assignStyles.card}>
      <View style={[assignStyles.stripe, { backgroundColor: zone?.color ?? Colors.primary }]} />
      <View style={assignStyles.body}>
        <View style={assignStyles.row}>
          <View style={assignStyles.info}>
            <Text style={assignStyles.role}>{assignment.role}</Text>
            <Text style={assignStyles.zone}>{zone?.name ?? assignment.zoneId}</Text>
            <Text style={assignStyles.meta}>{assignment.date} · {shift?.label ?? assignment.shiftType}</Text>
            {assignment.checkInTime && <Text style={assignStyles.meta}>Checked in: {String(assignment.checkInTime).slice(0, 16)}</Text>}
          </View>
          <StatusBadge status={assignment.status} />
        </View>
      </View>
    </View>
  );
}

const assignStyles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, marginBottom: Spacing.sm, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  stripe: { width: 4 },
  body: { flex: 1, padding: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  info: { flex: 1, gap: 2 },
  role: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  zone: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  meta: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  tabs: { flexDirection: 'row', backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tab: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  tabTextActive: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.sm },
  availTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: 4 },
  availSubtitle: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, marginBottom: Spacing.lg, lineHeight: 20 },
  fieldLabel: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary, marginBottom: Spacing.sm },
  dateScroll: { marginBottom: Spacing.sm },
  dateRow: { flexDirection: 'row', gap: Spacing.sm, paddingBottom: Spacing.sm },
  dateChip: { paddingVertical: 8, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface },
  dateChipSelected: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  dateChipText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  dateChipTextSelected: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  shiftOptions: { gap: Spacing.sm },
  shiftOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface, gap: Spacing.md },
  shiftOptionSelected: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  shiftOptionTime: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, width: 100 },
  shiftOptionLabel: { fontSize: Typography.fontSizeMD, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium },
  shiftOptionLabelSelected: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
});
