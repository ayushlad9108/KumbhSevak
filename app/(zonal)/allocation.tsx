/**
 * KumbhSevak — Intelligent Volunteer Allocation Engine UI
 * Runs the proximity + suitability recommendation algorithm.
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { ZONES, SHIFTS, ROLES_IN_ZONE } from '../../constants/Config';
import { DEMO_VOLUNTEERS, DEMO_STAFFING } from '../../constants/DemoData';
import { detectShortages, runAllocationEngine, haversineKm } from '../../lib/allocation/engine';
import type { AllocationCandidate, ShiftId } from '../../types';
import { format } from 'date-fns';

export default function AllocationScreen() {
  const [selectedZone, setSelectedZone] = useState('ramkund');
  const [selectedShift, setSelectedShift] = useState<ShiftId>('morning');
  const [selectedRole, setSelectedRole] = useState('Crowd Management');
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<AllocationCandidate[] | null>(null);
  const [approvedUids, setApprovedUids] = useState<Set<string>>(new Set());

  const zone = ZONES.find(z => z.id === selectedZone);
  const shortages = detectShortages({
    zones: ZONES,
    assignments: DEMO_STAFFING.zones.flatMap(s =>
      Array.from({ length: s.assigned }, () => ({
        zoneId: s.zoneId,
        date: '2027-08-15',
        shiftType: 'morning',
        status: 'confirmed',
      }))
    ),
    date: '2027-08-15',
    shiftId: 'morning',
  });

  const selectedZoneShortage = shortages.find(s => s.zoneId === selectedZone);

  function runEngine() {
    if (!zone) return;
    setRunning(true);
    setResults(null);

    // Simulate async computation
    setTimeout(() => {
      const targetLat = zone.lat;
      const targetLng = zone.lng;

      const candidates: AllocationCandidate[] = DEMO_VOLUNTEERS
        .filter(v => v.zone !== selectedZone) // Prioritize volunteers not already in target zone
        .map(v => {
          const dist = haversineKm(v.lat, v.lng, targetLat, targetLng);
          const skillMatch = v.skills.some(s => s.toLowerCase().includes('crowd') || s.toLowerCase().includes('management') || s.toLowerCase().includes('first'));
          const score = Math.max(0, 100 - dist * 10 + (skillMatch ? 20 : 0) + (v.status === 'available' ? 15 : 0));
          const reasons: string[] = [`${dist.toFixed(1)} km away`];
          if (skillMatch) reasons.push(`Relevant skills: ${v.skills.filter(s => s.includes('Aid') || s.includes('Control') || s.includes('Management')).join(', ')}`);
          if (v.status === 'available') reasons.push('Currently available');
          else reasons.push('Currently on duty — reassignment needed');

          return {
            uid: `demo_${v.name.replace(' ', '_').toLowerCase()}`,
            name: v.name,
            skills: v.skills,
            language: v.language,
            currentLat: v.lat,
            currentLng: v.lng,
            targetLat,
            targetLng,
            distanceKm: dist,
            score: Math.round(score),
            reasons,
            isAvailable: v.status === 'available',
            status: v.status === 'available' && score >= 60 ? 'recommended' : v.status === 'available' ? 'possible' : 'unavailable',
          } as AllocationCandidate;
        })
        .sort((a, b) => {
          if (a.status === 'recommended' && b.status !== 'recommended') return -1;
          if (b.status === 'recommended' && a.status !== 'recommended') return 1;
          return b.score - a.score;
        })
        .slice(0, 10);

      setResults(candidates);
      setRunning(false);
    }, 1200);
  }

  function handleApprove(uid: string, name: string) {
    Alert.alert('Confirm Reallocation', `Approve reassignment of ${name} to ${zone?.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve', onPress: () => {
          setApprovedUids(prev => new Set([...prev, uid]));
          Alert.alert('Approved', `${name} has been approved for reassignment to ${zone?.name}. This requires confirmation from the volunteer and their current group leader.`);
        }
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Volunteer Allocation Engine</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Shortage Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Shortage Status</Text>
          <Text style={styles.demoNote}>⚠️ Demo data — 2027-08-15 Morning Shift</Text>
          {shortages.map(s => s.shortage > 0 && (
            <TouchableOpacity key={s.zoneId} style={[styles.shortageCard, selectedZone === s.zoneId && styles.shortageCardSelected]} onPress={() => setSelectedZone(s.zoneId)} activeOpacity={0.8}>
              <Text style={styles.shortageZone}>{s.zoneName}</Text>
              <View style={styles.shortageBar}>
                <Text style={styles.shortageNumbers}>{s.assigned}/{s.required}</Text>
                <Text style={styles.shortageDiff}>-{s.shortage}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Configuration */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Allocation Request</Text>

          <Text style={styles.fieldLabel}>Target Zone</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            <View style={styles.chipRow}>
              {ZONES.map(z => (
                <TouchableOpacity key={z.id} style={[styles.chip, selectedZone === z.id && styles.chipSelected, { borderColor: selectedZone === z.id ? z.color : Colors.border }]} onPress={() => setSelectedZone(z.id)}>
                  <Text style={[styles.chipText, selectedZone === z.id && { color: z.color }]}>{z.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Text style={[styles.fieldLabel, { marginTop: Spacing.md }]}>Shift</Text>
          <View style={styles.chipRow}>
            {SHIFTS.map(s => (
              <TouchableOpacity key={s.id} style={[styles.chip, selectedShift === s.id && styles.chipSelected]} onPress={() => setSelectedShift(s.id as ShiftId)}>
                <Text style={[styles.chipText, selectedShift === s.id && styles.chipTextSelected]}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.fieldLabel, { marginTop: Spacing.md }]}>Required Role</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              {ROLES_IN_ZONE.slice(0, 5).map(r => (
                <TouchableOpacity key={r} style={[styles.chip, selectedRole === r && styles.chipSelected]} onPress={() => setSelectedRole(r)}>
                  <Text style={[styles.chipText, selectedRole === r && styles.chipTextSelected]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {zone && (
            <View style={styles.targetInfo}>
              <Text style={styles.targetLabel}>Target: {zone.name}</Text>
              {selectedZoneShortage && selectedZoneShortage.shortage > 0 && (
                <Text style={styles.shortageAlert}>⚠️ Shortage of {selectedZoneShortage.shortage} volunteers</Text>
              )}
            </View>
          )}

          <Button label={running ? 'Running Engine...' : '⚡ Run Allocation Engine'} onPress={runEngine} loading={running} fullWidth style={{ marginTop: Spacing.lg }} />

          <Text style={styles.engineNote}>
            The allocation engine uses a proximity + suitability scoring algorithm (Haversine distance + skill matching). It is NOT an AI/ML model — it is a transparent, explainable rule-based ranking system.
          </Text>
        </Card>

        {/* Results */}
        {running && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Computing proximity and suitability scores...</Text>
          </View>
        )}

        {results && !running && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recommended Volunteers</Text>
            <Text style={styles.resultsNote}>Ranked by proximity + skill match + availability. Approval required before actual reassignment.</Text>
            {results.map((c, i) => (
              <View key={c.uid} style={[styles.candidateCard, c.status === 'recommended' && styles.candidateRecommended, c.status === 'unavailable' && styles.candidateUnavailable]}>
                <View style={styles.candidateHeader}>
                  <View style={styles.rankBadge}><Text style={styles.rankText}>#{i + 1}</Text></View>
                  <View style={styles.candidateInfo}>
                    <Text style={styles.candidateName}>{c.name}</Text>
                    <Text style={styles.candidateLang}>Language: {c.language.toUpperCase()}</Text>
                  </View>
                  <View style={styles.scoreContainer}>
                    <Text style={[styles.score, c.status === 'recommended' && styles.scoreHigh, c.status === 'unavailable' && styles.scoreLow]}>{c.score}</Text>
                    <Text style={styles.scoreLabel}>score</Text>
                  </View>
                </View>
                <View style={styles.distanceRow}>
                  <Text style={styles.distance}>📍 {c.distanceKm.toFixed(1)} km away</Text>
                  {c.status === 'recommended' && <Text style={styles.recommendedTag}>✓ RECOMMENDED</Text>}
                  {c.status === 'unavailable' && <Text style={styles.unavailableTag}>UNAVAILABLE</Text>}
                </View>
                <View style={styles.reasons}>
                  {c.reasons.map((r, ri) => (
                    <Text key={ri} style={styles.reason}>• {r}</Text>
                  ))}
                </View>
                {c.skills.length > 0 && (
                  <View style={styles.skillsRow}>
                    {c.skills.slice(0, 3).map(s => (
                      <View key={s} style={styles.skillChip}><Text style={styles.skillText}>{s}</Text></View>
                    ))}
                  </View>
                )}
                {c.status !== 'unavailable' && !approvedUids.has(c.uid) && (
                  <Button label="Approve Reassignment" onPress={() => handleApprove(c.uid, c.name)} variant="outline" size="sm" style={{ marginTop: Spacing.sm }} />
                )}
                {approvedUids.has(c.uid) && (
                  <Text style={styles.approvedTag}>✅ Approved — awaiting volunteer confirmation</Text>
                )}
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.dark, borderBottomWidth: 1, borderBottomColor: '#1A2A26' },
  headerTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  scroll: { flex: 1 },
  section: { paddingHorizontal: Spacing.md, paddingTop: Spacing.lg },
  sectionTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  demoNote: { fontSize: Typography.fontSizeXS, color: '#795548', marginBottom: Spacing.md },
  shortageCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1.5, borderColor: Colors.border, marginBottom: Spacing.sm },
  shortageCardSelected: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  shortageZone: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: 4 },
  shortageBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  shortageNumbers: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  shortageDiff: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.emergency },
  fieldLabel: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary, marginBottom: Spacing.sm },
  chipScroll: { marginBottom: Spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.sm },
  chip: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface },
  chipSelected: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  chipText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  chipTextSelected: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  targetInfo: { backgroundColor: Colors.infoLight, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.md, gap: 2 },
  targetLabel: { fontSize: Typography.fontSizeSM, color: Colors.info, fontWeight: Typography.fontWeightMedium },
  shortageAlert: { fontSize: Typography.fontSizeSM, color: Colors.warning, fontWeight: Typography.fontWeightMedium },
  engineNote: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, lineHeight: 16, marginTop: Spacing.sm, fontStyle: 'italic' },
  loadingContainer: { alignItems: 'center', paddingVertical: Spacing['3xl'], gap: Spacing.md },
  loadingText: { color: Colors.textMuted, fontSize: Typography.fontSizeSM },
  resultsNote: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, marginBottom: Spacing.md, lineHeight: 18 },
  candidateCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.sm, gap: Spacing.sm },
  candidateRecommended: { borderColor: Colors.success, backgroundColor: Colors.successLight },
  candidateUnavailable: { opacity: 0.6 },
  candidateHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  rankBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  rankText: { color: '#FFF', fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightBold },
  candidateInfo: { flex: 1 },
  candidateName: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  candidateLang: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  scoreContainer: { alignItems: 'center' },
  score: { fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold, color: Colors.textMuted },
  scoreHigh: { color: Colors.success },
  scoreLow: { color: Colors.error },
  scoreLabel: { fontSize: 10, color: Colors.textMuted },
  distanceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  distance: { flex: 1, fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  recommendedTag: { fontSize: Typography.fontSizeXS, color: Colors.success, fontWeight: Typography.fontWeightBold },
  unavailableTag: { fontSize: Typography.fontSizeXS, color: Colors.error, fontWeight: Typography.fontWeightBold },
  reasons: { gap: 2 },
  reason: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  skillChip: { backgroundColor: Colors.infoLight, paddingVertical: 2, paddingHorizontal: 8, borderRadius: 4 },
  skillText: { fontSize: 10, color: Colors.info },
  approvedTag: { fontSize: Typography.fontSizeXS, color: Colors.success, fontWeight: Typography.fontWeightMedium, marginTop: 4 },
});
