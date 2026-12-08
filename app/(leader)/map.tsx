/**
 * KumbhSevak — Leader Team Map
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { DEMO_VOLUNTEERS } from '../../constants/DemoData';
import { ZONES } from '../../constants/Config';

export default function LeaderMapScreen() {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const teamVolunteers = DEMO_VOLUNTEERS.filter(v =>
    selectedZone ? v.zone === selectedZone : true
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <DemoBanner />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Team Location Map</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Map Visualization */}
        <View style={styles.mapContainer}>
          <View style={styles.mapBg}>
            <Text style={styles.mapTitle}>🗺️ Nashik Kumbh Mela — Volunteer Positions</Text>
            <Text style={styles.mapSubtitle}>⚠️ Demo — Simulated coordinates only</Text>

            {/* Zone Markers */}
            <View style={styles.zoneMarkers}>
              {ZONES.map(z => {
                const count = DEMO_VOLUNTEERS.filter(v => v.zone === z.id).length;
                const onDuty = DEMO_VOLUNTEERS.filter(v => v.zone === z.id && v.status === 'on_duty').length;
                return (
                  <TouchableOpacity
                    key={z.id}
                    style={[styles.zoneMarker, { backgroundColor: z.color + '20', borderColor: z.color }, selectedZone === z.id && styles.zoneMarkerSelected]}
                    onPress={() => setSelectedZone(selectedZone === z.id ? null : z.id)}
                  >
                    <View style={[styles.zoneDot, { backgroundColor: z.color }]} />
                    <View>
                      <Text style={styles.zoneName}>{z.name}</Text>
                      <Text style={styles.zoneCount}>{onDuty}/{count} active</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.mapNote}>
              Full interactive map requires Expo Go / native build with react-native-maps integration.{'\n'}
              Web: Leaflet/OpenStreetMap can be integrated for browser deployment.
            </Text>
          </View>
        </View>

        {/* Volunteer List */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>
            {selectedZone ? `Volunteers at ${ZONES.find(z => z.id === selectedZone)?.name}` : 'All Volunteers'}
          </Text>
          <Text style={styles.listCount}>{teamVolunteers.length} total</Text>
          {selectedZone && (
            <TouchableOpacity onPress={() => setSelectedZone(null)}>
              <Text style={styles.clearFilter}>Clear ✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.list}>
          {teamVolunteers.map((v, i) => {
            const zone = ZONES.find(z => z.id === v.zone);
            return (
              <View key={i} style={styles.volunteerCard}>
                <View style={[styles.volDot, v.status === 'on_duty' ? styles.dotActive : styles.dotOff]} />
                <View style={styles.volInfo}>
                  <Text style={styles.volName}>{v.name}</Text>
                  <Text style={styles.volMeta}>{zone?.name} · Lang: {v.language.toUpperCase()}</Text>
                  <Text style={styles.volCoords}>📍 {v.lat.toFixed(4)}, {v.lng.toFixed(4)} (simulated)</Text>
                </View>
                <StatusBadge status={v.status === 'on_duty' ? 'on_duty' : 'available'} size="sm" />
              </View>
            );
          })}
        </View>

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
  mapContainer: { margin: Spacing.md, borderRadius: BorderRadius.lg, overflow: 'hidden' },
  mapBg: { backgroundColor: Colors.dark, padding: Spacing.lg, minHeight: 260, gap: Spacing.md },
  mapTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  mapSubtitle: { fontSize: Typography.fontSizeXS, color: Colors.accent },
  zoneMarkers: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  zoneMarker: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1.5, gap: Spacing.sm },
  zoneMarkerSelected: { borderWidth: 2.5 },
  zoneDot: { width: 12, height: 12, borderRadius: 6 },
  zoneName: { fontSize: Typography.fontSizeSM, color: Colors.textOnDark, fontWeight: Typography.fontWeightMedium },
  zoneCount: { fontSize: 10, color: 'rgba(255,255,255,0.6)' },
  mapNote: { fontSize: 10, color: 'rgba(255,255,255,0.4)', lineHeight: 16 },
  listHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.sm },
  listTitle: { flex: 1, fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  listCount: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  clearFilter: { fontSize: Typography.fontSizeSM, color: Colors.primary, fontWeight: Typography.fontWeightMedium },
  list: { paddingHorizontal: Spacing.md, gap: Spacing.sm },
  volunteerCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, gap: Spacing.md },
  volDot: { width: 10, height: 10, borderRadius: 5, flexShrink: 0 },
  dotActive: { backgroundColor: Colors.success },
  dotOff: { backgroundColor: Colors.textMuted },
  volInfo: { flex: 1, gap: 2 },
  volName: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightSemibold, color: Colors.textPrimary },
  volMeta: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  volCoords: { fontSize: 10, color: Colors.textMuted },
});
