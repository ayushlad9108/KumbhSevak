/**
 * KumbhSevak — Zone Management
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/ui/Card';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { ZONES, ROLES_IN_ZONE } from '../../constants/Config';
import { DEMO_VOLUNTEERS, DEMO_STAFFING } from '../../constants/DemoData';

export default function ZonesScreen() {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const zone = selectedZone ? ZONES.find(z => z.id === selectedZone) : null;
  const zoneVolunteers = zone ? DEMO_VOLUNTEERS.filter(v => v.zone === zone.id) : [];
  const zoneStaffing = zone ? DEMO_STAFFING.zones.find(s => s.zoneId === zone.id) : null;

  if (zone) {
    const pct = zoneStaffing ? Math.round((zoneStaffing.assigned / zone.capacity) * 100) : 0;
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setSelectedZone(null)}><Text style={styles.back}>← All Zones</Text></TouchableOpacity>
          <Text style={styles.headerTitle}>{zone.name}</Text>
        </View>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={[styles.zoneHero, { backgroundColor: zone.color }]}>
            <Text style={styles.zoneHeroName}>{zone.name}</Text>
            <Text style={styles.zoneHeroCoords}>{zone.lat.toFixed(4)}, {zone.lng.toFixed(4)}</Text>
          </View>
          <View style={styles.content}>
            <Card>
              <Text style={styles.sectionTitle}>Staffing Status</Text>
              <View style={styles.staffRow}>
                <View style={styles.staffStat}><Text style={[styles.staffValue, { color: zone.color }]}>{zoneStaffing?.assigned ?? 0}</Text><Text style={styles.staffLabel}>Assigned</Text></View>
                <View style={styles.staffStat}><Text style={styles.staffValue}>{zone.capacity}</Text><Text style={styles.staffLabel}>Required</Text></View>
                <View style={styles.staffStat}><Text style={[styles.staffValue, pct < 85 ? { color: Colors.warning } : { color: Colors.success }]}>{pct}%</Text><Text style={styles.staffLabel}>Fill Rate</Text></View>
              </View>
              <View style={styles.barBg}><View style={[styles.barFill, { width: `${pct}%`, backgroundColor: pct < 85 ? Colors.warning : Colors.success }]} /></View>
              {zoneStaffing && zoneStaffing.required > zoneStaffing.assigned && (
                <Text style={styles.shortageText}>⚠️ Shortage of {zoneStaffing.required - zoneStaffing.assigned} volunteers</Text>
              )}
            </Card>

            <Card>
              <Text style={styles.sectionTitle}>Supported Roles</Text>
              <View style={styles.rolesWrap}>
                {ROLES_IN_ZONE.map(r => (
                  <View key={r} style={[styles.roleChip, { borderColor: zone.color }]}>
                    <Text style={styles.roleText}>{r}</Text>
                  </View>
                ))}
              </View>
            </Card>

            <Card>
              <Text style={styles.sectionTitle}>Active Volunteers ({zoneVolunteers.length})</Text>
              <Text style={styles.demoNote}>⚠️ Demo data</Text>
              {zoneVolunteers.map((v, i) => (
                <View key={i} style={styles.volRow}>
                  <View style={[styles.volDot, v.status === 'on_duty' ? styles.dotActive : styles.dotOff]} />
                  <Text style={styles.volName}>{v.name}</Text>
                  <Text style={styles.volSkills}>{v.skills.slice(0, 1).join('')}</Text>
                  <Text style={styles.volStatus}>{v.status === 'on_duty' ? 'On Duty' : 'Available'}</Text>
                </View>
              ))}
            </Card>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Zone Management</Text>
        <Text style={styles.demoTagHeader}>⚠️ Demo</Text>
      </View>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {ZONES.map(z => {
            const staffing = DEMO_STAFFING.zones.find(s => s.zoneId === z.id);
            const volunteers = DEMO_VOLUNTEERS.filter(v => v.zone === z.id);
            const onDuty = volunteers.filter(v => v.status === 'on_duty').length;
            const pct = staffing ? Math.round((staffing.assigned / z.capacity) * 100) : 0;
            const shortage = staffing ? Math.max(0, z.capacity - staffing.assigned) : z.capacity;

            return (
              <TouchableOpacity key={z.id} style={styles.zoneCard} onPress={() => setSelectedZone(z.id)} activeOpacity={0.85}>
                <View style={[styles.zoneStripe, { backgroundColor: z.color }]} />
                <View style={styles.zoneBody}>
                  <View style={styles.zoneNameRow}>
                    <Text style={styles.zoneName}>{z.name}</Text>
                    {shortage > 0 && <View style={styles.shortageTag}><Text style={styles.shortageTagText}>-{shortage}</Text></View>}
                  </View>
                  <View style={styles.zoneStats}>
                    <Text style={styles.zoneStat}>{onDuty} on duty</Text>
                    <Text style={styles.zoneStatSep}>·</Text>
                    <Text style={styles.zoneStat}>{volunteers.length} total</Text>
                    <Text style={styles.zoneStatSep}>·</Text>
                    <Text style={[styles.zoneStat, pct < 85 && styles.statWarning]}>{pct}% filled</Text>
                  </View>
                  <View style={styles.zoneBarBg}><View style={[styles.zoneBarFill, { width: `${pct}%`, backgroundColor: pct < 85 ? Colors.warning : z.color }]} /></View>
                </View>
                <Text style={styles.zoneArrow}>→</Text>
              </TouchableOpacity>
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
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.dark, borderBottomWidth: 1, borderBottomColor: '#1A2A26' },
  back: { color: Colors.accent, fontSize: Typography.fontSizeSM, marginRight: Spacing.md },
  headerTitle: { flex: 1, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  demoTagHeader: { fontSize: Typography.fontSizeXS, color: '#FFD600' },
  scroll: { flex: 1 },
  zoneHero: { padding: Spacing['2xl'], gap: Spacing.sm },
  zoneHeroName: { fontSize: Typography.fontSize2XL, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  zoneHeroCoords: { fontSize: Typography.fontSizeSM, color: 'rgba(255,255,255,0.7)' },
  content: { padding: Spacing.md, gap: Spacing.md },
  sectionTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.md },
  demoNote: { fontSize: Typography.fontSizeXS, color: '#795548', backgroundColor: '#FFF8E1', padding: Spacing.sm, borderRadius: 4, marginBottom: Spacing.sm },
  staffRow: { flexDirection: 'row', marginBottom: Spacing.md },
  staffStat: { flex: 1, alignItems: 'center', gap: 2 },
  staffValue: { fontSize: Typography.fontSize2XL, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  staffLabel: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  barBg: { height: 8, backgroundColor: Colors.border, borderRadius: 4 },
  barFill: { height: 8, borderRadius: 4 },
  shortageText: { fontSize: Typography.fontSizeSM, color: Colors.warning, fontWeight: Typography.fontWeightMedium, marginTop: Spacing.sm },
  rolesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  roleChip: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: BorderRadius.full, borderWidth: 1.5 },
  roleText: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  volRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: Spacing.md },
  volDot: { width: 10, height: 10, borderRadius: 5 },
  dotActive: { backgroundColor: Colors.success },
  dotOff: { backgroundColor: Colors.textMuted },
  volName: { flex: 1, fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, color: Colors.textPrimary },
  volSkills: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  volStatus: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  zoneCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  zoneStripe: { width: 5, alignSelf: 'stretch' },
  zoneBody: { flex: 1, padding: Spacing.md, gap: 6 },
  zoneNameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  zoneName: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, flex: 1 },
  shortageTag: { backgroundColor: Colors.errorLight, paddingVertical: 2, paddingHorizontal: 8, borderRadius: 4 },
  shortageTagText: { fontSize: Typography.fontSizeXS, color: Colors.error, fontWeight: Typography.fontWeightBold },
  zoneStats: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  zoneStat: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  zoneStatSep: { color: Colors.textMuted },
  statWarning: { color: Colors.warning, fontWeight: Typography.fontWeightBold },
  zoneBarBg: { height: 5, backgroundColor: Colors.border, borderRadius: 3 },
  zoneBarFill: { height: 5, borderRadius: 3 },
  zoneArrow: { paddingHorizontal: Spacing.md, color: Colors.textMuted, fontSize: Typography.fontSizeLG },
});
