/**
 * KumbhSevak — Leader Team Management
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { DEMO_VOLUNTEERS } from '../../constants/DemoData';
import { ZONES } from '../../constants/Config';

export default function TeamScreen() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'on_duty' | 'available'>('all');

  const filtered = DEMO_VOLUNTEERS
    .filter(v => v.name.toLowerCase().includes(search.toLowerCase()))
    .filter(v => filter === 'all' || v.status === filter);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Team Members</Text>
        <Text style={styles.demoTag}>⚠️ Demo Data</Text>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput style={styles.searchInput} value={search} onChangeText={setSearch} placeholder="Search volunteers..." placeholderTextColor={Colors.textMuted} />
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {(['all', 'on_duty', 'available'] as const).map(f => (
          <TouchableOpacity key={f} style={[styles.filterChip, filter === f && styles.filterChipActive]} onPress={() => setFilter(f)}>
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? 'All' : f === 'on_duty' ? 'On Duty' : 'Available'}
            </Text>
          </TouchableOpacity>
        ))}
        <Text style={styles.filterCount}>{filtered.length} volunteers</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState icon="🔍" title="No volunteers found" description="Try adjusting your search or filters." />
        ) : (
          <View style={styles.list}>
            {filtered.map((v, i) => {
              const zone = ZONES.find(z => z.id === v.zone);
              return (
                <TouchableOpacity key={i} style={styles.card} activeOpacity={0.85}>
                  <View style={styles.cardLeft}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{v.name[0]}</Text>
                      <View style={[styles.avatarDot, v.status === 'on_duty' ? styles.dotActive : styles.dotOff]} />
                    </View>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.name}>{v.name}</Text>
                    <Text style={styles.zone}>{zone?.name ?? v.zone}</Text>
                    <View style={styles.skillsRow}>
                      {v.skills.slice(0, 2).map(s => (
                        <View key={s} style={styles.skillChip}><Text style={styles.skillText}>{s}</Text></View>
                      ))}
                    </View>
                  </View>
                  <View style={styles.cardRight}>
                    <StatusBadge status={v.status === 'on_duty' ? 'on_duty' : 'available'} size="sm" />
                    <Text style={styles.language}>{v.language.toUpperCase()}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.dark, borderBottomWidth: 1, borderBottomColor: '#1A2A26' },
  headerTitle: { flex: 1, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  demoTag: { fontSize: Typography.fontSizeXS, color: '#FFD600', backgroundColor: 'rgba(255,214,0,0.15)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, margin: Spacing.md, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  searchIcon: { fontSize: 16, marginRight: Spacing.sm },
  searchInput: { flex: 1, paddingVertical: Spacing.sm, fontSize: Typography.fontSizeMD, color: Colors.textPrimary },
  filterRow: { flexDirection: 'row', paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm, alignItems: 'center', gap: Spacing.sm },
  filterChip: { paddingVertical: 5, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface },
  filterChipActive: { borderColor: Colors.dark, backgroundColor: Colors.dark },
  filterText: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  filterTextActive: { color: Colors.textOnDark, fontWeight: Typography.fontWeightBold },
  filterCount: { flex: 1, textAlign: 'right', fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  scroll: { flex: 1 },
  list: { paddingHorizontal: Spacing.md, gap: Spacing.sm },
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, gap: Spacing.md, alignItems: 'center' },
  cardLeft: {},
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.dark, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  avatarText: { color: Colors.accent, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold },
  avatarDot: { position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: Colors.surface },
  dotActive: { backgroundColor: Colors.success },
  dotOff: { backgroundColor: Colors.textMuted },
  cardInfo: { flex: 1, gap: 2 },
  name: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  zone: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 },
  skillChip: { backgroundColor: Colors.infoLight, paddingVertical: 2, paddingHorizontal: 6, borderRadius: 4 },
  skillText: { fontSize: 10, color: Colors.info },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  language: { fontSize: 10, color: Colors.textMuted, fontWeight: Typography.fontWeightBold },
});
