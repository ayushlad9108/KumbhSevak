/**
 * KumbhSevak — What-If Simulation
 * Simulate staffing scenarios without affecting real data.
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { ZONES } from '../../constants/Config';
import { DEMO_VOLUNTEERS, DEMO_STAFFING } from '../../constants/DemoData';
import { runWhatIfSimulation, haversineKm } from '../../lib/allocation/engine';
import type { AllocationCandidate } from '../../types';

export default function SimulationScreen() {
  const [selectedZone, setSelectedZone] = useState('ramkund');
  const [removeCount, setRemoveCount] = useState(20);
  const [result, setResult] = useState<ReturnType<typeof runWhatIfSimulation> | null>(null);

  const zone = ZONES.find(z => z.id === selectedZone);
  const staffing = DEMO_STAFFING.zones.find(s => s.zoneId === selectedZone);

  function runSimulation() {
    if (!zone || !staffing) return;

    const targetLat = zone.lat;
    const targetLng = zone.lng;

    const available: AllocationCandidate[] = DEMO_VOLUNTEERS
      .filter(v => v.zone !== selectedZone && v.status === 'available')
      .map(v => ({
        uid: v.name.toLowerCase().replace(' ', '_'),
        name: v.name,
        skills: v.skills,
        language: v.language,
        currentLat: v.lat,
        currentLng: v.lng,
        targetLat,
        targetLng,
        distanceKm: haversineKm(v.lat, v.lng, targetLat, targetLng),
        score: 60,
        reasons: ['Available for reallocation'],
        isAvailable: true,
        status: 'possible' as const,
      }));

    const sim = runWhatIfSimulation({
      zoneId: selectedZone,
      zoneName: zone.name,
      currentAssigned: staffing.assigned,
      capacity: zone.capacity,
      removeCount,
      availableForReassignment: available,
    });

    setResult(sim);
  }

  const impactColors: Record<string, string> = {
    manageable: Colors.success,
    moderate: Colors.warning,
    significant: Colors.secondary,
    critical: Colors.emergency,
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => { /* router.back() */ }}>
          <Text style={styles.back}>← Command</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>What-If Simulation</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerIcon}>⚠️</Text>
          <Text style={styles.disclaimerText}>
            Simulation only. Results do NOT affect real assignments or volunteer data.
          </Text>
        </View>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Simulation Parameters</Text>

          <Text style={styles.fieldLabel}>Select Zone</Text>
          <View style={styles.zoneOptions}>
            {ZONES.map(z => (
              <TouchableOpacity key={z.id} style={[styles.zoneChip, selectedZone === z.id && styles.zoneChipSelected, { borderColor: selectedZone === z.id ? z.color : Colors.border }]} onPress={() => { setSelectedZone(z.id); setResult(null); }}>
                <Text style={[styles.zoneChipText, selectedZone === z.id && { color: z.color, fontWeight: Typography.fontWeightBold }]}>{z.name}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {zone && staffing && (
            <View style={styles.currentStatus}>
              <Text style={styles.currentStatusTitle}>Current Status: {zone.name}</Text>
              <Text style={styles.currentStatusDetail}>{staffing.assigned}/{zone.capacity} assigned · Shift: Morning · 2027-08-15</Text>
            </View>
          )}

          <Text style={[styles.fieldLabel, { marginTop: Spacing.lg }]}>Simulate Removal of Volunteers</Text>
          <Text style={styles.fieldHint}>How many volunteers become unavailable?</Text>
          <View style={styles.counter}>
            <TouchableOpacity style={styles.counterBtn} onPress={() => setRemoveCount(v => Math.max(1, v - 5))}>
              <Text style={styles.counterBtnText}>−5</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.counterBtn} onPress={() => setRemoveCount(v => Math.max(1, v - 1))}>
              <Text style={styles.counterBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.counterValue}>{removeCount}</Text>
            <TouchableOpacity style={styles.counterBtn} onPress={() => setRemoveCount(v => Math.min(staffing?.assigned ?? 50, v + 1))}>
              <Text style={styles.counterBtnText}>+</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.counterBtn} onPress={() => setRemoveCount(v => Math.min(staffing?.assigned ?? 50, v + 5))}>
              <Text style={styles.counterBtnText}>+5</Text>
            </TouchableOpacity>
          </View>

          <Button label="▶ Run Simulation" onPress={runSimulation} fullWidth style={{ marginTop: Spacing.lg }} />
        </Card>

        {result && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Simulation Results</Text>

            <View style={[styles.impactCard, { backgroundColor: (impactColors[result.impact] ?? Colors.info) + '20', borderColor: impactColors[result.impact] ?? Colors.info }]}>
              <Text style={[styles.impactLabel, { color: impactColors[result.impact] }]}>Impact Level</Text>
              <Text style={[styles.impactValue, { color: impactColors[result.impact] }]}>{result.impact.toUpperCase()}</Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Shifts Affected</Text>
              <Text style={styles.resultValue}>{result.affectedShifts}</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>New Shortage</Text>
              <Text style={[styles.resultValue, result.newShortage > 0 && { color: Colors.emergency }]}>{result.newShortage} volunteers</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Suggested Replacements</Text>
              <Text style={styles.resultValue}>{result.suggestedReplacements.length} available</Text>
            </View>

            {result.suggestedReplacements.length > 0 && (
              <View style={styles.replacements}>
                <Text style={styles.replacementsTitle}>Suggested Replacements from Nearby Zones</Text>
                {result.suggestedReplacements.map((r, i) => (
                  <View key={r.uid} style={styles.replacementRow}>
                    <Text style={styles.replacementRank}>#{i + 1}</Text>
                    <View style={styles.replacementInfo}>
                      <Text style={styles.replacementName}>{r.name}</Text>
                      <Text style={styles.replacementDist}>{r.distanceKm.toFixed(1)} km away</Text>
                    </View>
                    <Text style={styles.replacementSim}>SIM ONLY</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.simFooter}>
              <Text style={styles.simFooterText}>
                This is a simulation only. No volunteer assignments have been changed. Use the Allocation Engine to initiate actual reassignments with proper authorization.
              </Text>
            </View>
          </Card>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.dark, borderBottomWidth: 1, borderBottomColor: '#1A2A26', gap: Spacing.md },
  back: { color: Colors.accent, fontSize: Typography.fontSizeSM },
  headerTitle: { flex: 1, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  disclaimer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF8E1', margin: Spacing.md, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm, borderWidth: 1, borderColor: '#FFD600' },
  disclaimerIcon: { fontSize: 20 },
  disclaimerText: { flex: 1, fontSize: Typography.fontSizeSM, color: '#795548', fontWeight: Typography.fontWeightMedium },
  scroll: { flex: 1 },
  section: { marginHorizontal: Spacing.md, marginBottom: Spacing.md },
  sectionTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.md },
  fieldLabel: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary, marginBottom: Spacing.sm },
  fieldHint: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, marginBottom: Spacing.sm },
  zoneOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.sm },
  zoneChip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: BorderRadius.full, borderWidth: 1.5, backgroundColor: Colors.surface },
  zoneChipSelected: {},
  zoneChipText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  currentStatus: { backgroundColor: Colors.infoLight, borderRadius: BorderRadius.md, padding: Spacing.sm, gap: 2 },
  currentStatusTitle: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.info },
  currentStatusDetail: { fontSize: Typography.fontSizeXS, color: Colors.info },
  counter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  counterBtn: { backgroundColor: Colors.surfaceAlt, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
  counterBtnText: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  counterValue: { fontSize: Typography.fontSize2XL, fontWeight: Typography.fontWeightBold, color: Colors.primary, minWidth: 60, textAlign: 'center' },
  impactCard: { borderRadius: BorderRadius.md, padding: Spacing.lg, alignItems: 'center', marginBottom: Spacing.lg, borderWidth: 1, gap: 4 },
  impactLabel: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium },
  impactValue: { fontSize: Typography.fontSize2XL, fontWeight: Typography.fontWeightBold },
  resultRow: { flexDirection: 'row', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  resultLabel: { flex: 1, fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  resultValue: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  replacements: { marginTop: Spacing.lg, gap: Spacing.sm },
  replacementsTitle: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  replacementRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceAlt, borderRadius: BorderRadius.md, padding: Spacing.sm, gap: Spacing.md },
  replacementRank: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.textMuted, width: 24 },
  replacementInfo: { flex: 1 },
  replacementName: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightMedium, color: Colors.textPrimary },
  replacementDist: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  replacementSim: { fontSize: 10, color: Colors.warning, fontWeight: Typography.fontWeightBold, backgroundColor: Colors.warningLight, paddingVertical: 2, paddingHorizontal: 6, borderRadius: 4 },
  simFooter: { backgroundColor: Colors.infoLight, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.lg },
  simFooterText: { fontSize: Typography.fontSizeXS, color: Colors.info, lineHeight: 16 },
});
