/**
 * KumbhSevak — Leader Team Map with real Nashik map
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NashikMap } from '../../components/maps/NashikMap';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { DEMO_VOLUNTEERS } from '../../constants/DemoData';
import { ZONES } from '../../constants/Config';
import type { VolunteerLocation } from '../../types';

const DEMO_LOCATIONS: VolunteerLocation[] = DEMO_VOLUNTEERS.map(v => ({
  uid: `demo_${v.name.toLowerCase().replace(/\s/g, '_')}`,
  volunteerName: v.name,
  lat: v.lat,
  lng: v.lng,
  zoneId: v.zone,
  status: v.status === 'on_duty' ? 'active' : 'idle',
  isDemo: true,
  updatedAt: new Date().toISOString(),
}));

export default function LeaderMapScreen() {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'on_duty' | 'available'>('all');

  const filteredLocations = filter === 'all' ? DEMO_LOCATIONS
    : filter === 'on_duty' ? DEMO_LOCATIONS.filter(l => l.status === 'active')
    : DEMO_LOCATIONS.filter(l => l.status === 'idle');

  const teamVolunteers = DEMO_VOLUNTEERS.filter(v =>
    selectedZone ? v.zone === selectedZone : true
  ).filter(v =>
    filter === 'all' ? true : filter === 'on_duty' ? v.status === 'on_duty' : v.status === 'available'
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <DemoBanner />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Team Location Map</Text>
        <Text style={styles.headerSub}>{filteredLocations.length} volunteers shown</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Filters */}
        <View style={styles.filters}>
          {(['all', 'on_duty', 'available'] as const).map(f => (
            <TouchableOpacity key={f} style={[styles.filterChip, filter === f && styles.filterChipActive]} onPress={() => setFilter(f)}>
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f === 'all' ? '👁 All' : f === 'on_duty' ? '🟢 On Duty' : '⚪ Available'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Real Nashik Map */}
        <View style={styles.mapContainer}>
          <NashikMap
            volunteerLocations={filteredLocations}
            selectedZone={selectedZone}
            onZoneClick={id => setSelectedZone(selectedZone === id ? null : id)}
            height={380}
            showControls
          />
        </View>

        {/* Zone Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.zoneScroll} contentContainerStyle={styles.zoneScrollContent}>
          <TouchableOpacity style={[styles.zoneChip, !selectedZone && styles.zoneChipActive]} onPress={() => setSelectedZone(null)}>
            <Text style={[styles.zoneChipText, !selectedZone && styles.zoneChipTextActive]}>All Zones</Text>
          </TouchableOpacity>
          {ZONES.map(z => (
            <TouchableOpacity key={z.id} style={[styles.zoneChip, selectedZone === z.id && styles.zoneChipActive, { borderColor: z.color }]} onPress={() => setSelectedZone(selectedZone === z.id ? null : z.id)}>
              <View style={[styles.zoneDot, { backgroundColor: z.color }]} />
              <Text style={[styles.zoneChipText, selectedZone === z.id && styles.zoneChipTextActive]}>{z.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Volunteer List */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>
            {selectedZone ? ZONES.find(z => z.id === selectedZone)?.name : 'All Volunteers'}
          </Text>
          <Text style={styles.listCount}>{teamVolunteers.length} volunteers</Text>
        </View>

        <View style={styles.list}>
          {teamVolunteers.map((v, i) => {
            const zone = ZONES.find(z => z.id === v.zone);
            return (
              <View key={i} style={styles.volCard}>
                <View style={[styles.volDot, v.status === 'on_duty' ? styles.dotActive : styles.dotOff]} />
                <View style={styles.volInfo}>
                  <Text style={styles.volName}>{v.name}</Text>
                  <Text style={styles.volMeta}>{zone?.name} · {v.language.toUpperCase()}</Text>
                  <Text style={styles.volCoords}>📍 {v.lat.toFixed(4)}, {v.lng.toFixed(4)} · SIM</Text>
                </View>
                <View style={styles.volRight}>
                  <StatusBadge status={v.status === 'on_duty' ? 'on_duty' : 'available'} size="sm" />
                  <Text style={styles.volSkills}>{v.skills[0]}</Text>
                </View>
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
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.dark, flexDirection: 'row', alignItems: 'center' },
  headerTitle: { flex: 1, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  headerSub: { fontSize: Typography.fontSizeXS, color: 'rgba(255,255,255,0.5)' },
  filters: { flexDirection: 'row', gap: Spacing.sm, padding: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  filterChip: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border },
  filterChipActive: { borderColor: Colors.dark, backgroundColor: Colors.dark },
  filterText: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  filterTextActive: { color: '#FFF', fontWeight: Typography.fontWeightBold },
  scroll: { flex: 1 },
  mapContainer: { margin: Spacing.md, borderRadius: BorderRadius.lg, overflow: 'hidden' },
  zoneScroll: { maxHeight: 44 },
  zoneScrollContent: { paddingHorizontal: Spacing.md, gap: Spacing.sm, alignItems: 'center' },
  zoneChip: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 14, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface, gap: 6 },
  zoneChipActive: { backgroundColor: Colors.dark, borderColor: Colors.dark },
  zoneDot: { width: 8, height: 8, borderRadius: 4 },
  zoneChipText: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  zoneChipTextActive: { color: '#FFF', fontWeight: Typography.fontWeightBold },
  listHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  listTitle: { flex: 1, fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  listCount: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  list: { paddingHorizontal: Spacing.md, gap: Spacing.sm },
  volCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, gap: Spacing.md },
  volDot: { width: 10, height: 10, borderRadius: 5, flexShrink: 0 },
  dotActive: { backgroundColor: Colors.success },
  dotOff: { backgroundColor: Colors.textMuted },
  volInfo: { flex: 1, gap: 2 },
  volName: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightSemibold, color: Colors.textPrimary },
  volMeta: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  volCoords: { fontSize: 10, color: Colors.textMuted },
  volRight: { alignItems: 'flex-end', gap: 4 },
  volSkills: { fontSize: 10, color: Colors.textMuted },
});
