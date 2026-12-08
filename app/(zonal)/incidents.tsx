/**
 * KumbhSevak — Zonal Incident Management
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthState } from '../../hooks/useAuth';
import { getAllIncidents, updateIncident, writeAuditLog } from '../../lib/firebase/firestore';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { DEMO_INCIDENTS } from '../../constants/DemoData';
import { INCIDENT_CATEGORIES, INCIDENT_STATUSES } from '../../constants/Config';
import type { Incident } from '../../types';

export default function ZonalIncidentsScreen() {
  const { user, profile } = useAuthState();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [updating, setUpdating] = useState(false);
  const [note, setNote] = useState('');
  const [showDemo, setShowDemo] = useState(true);

  useEffect(() => { if (user) loadIncidents(); }, [user]);

  async function loadIncidents() {
    try {
      const all = await getAllIncidents();
      setIncidents(all);
    } catch {}
  }

  const displayIncidents: Incident[] = showDemo
    ? DEMO_INCIDENTS.map(d => ({
        ...d, id: d.incidentId, reportedBy: d.reportedBy,
        reportedByName: d.reportedBy,
        reportedByRole: 'volunteer' as const,
        responseNotes: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
      } as unknown as Incident))
    : incidents;

  const filtered = filterStatus === 'all' ? displayIncidents : displayIncidents.filter(i => i.status === filterStatus);

  const selectedIncident = displayIncidents.find(i => i.incidentId === selected || i.id === selected);

  async function handleClose(inc: Incident) {
    if (!note.trim()) { Alert.alert('Required', 'Please add closure notes before closing the incident.'); return; }
    if (showDemo) { Alert.alert('Demo', 'Incident closure simulated.'); return; }
    setUpdating(true);
    try {
      await updateIncident(inc.id, {
        status: 'Closed',
        resolutionDetails: note,
        closedAt: new Date().toISOString(),
      });
      await writeAuditLog({ action: 'incident_closed', actorUid: user!.uid, actorName: profile!.fullName, actorRole: 'zonal', details: { incidentId: inc.incidentId, note } });
      setSelected(null);
      setNote('');
      loadIncidents();
    } catch { Alert.alert('Error', 'Failed to close incident.'); }
    finally { setUpdating(false); }
  }

  if (selectedIncident) {
    const cat = INCIDENT_CATEGORIES.find(c => c.id === selectedIncident.category);
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setSelected(null)}><Text style={styles.back}>← Back</Text></TouchableOpacity>
          <Text style={styles.headerTitle}>Incident Detail</Text>
        </View>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Card>
              <View style={styles.detailHeader}>
                <Text style={styles.detailId}>{selectedIncident.incidentId}</Text>
                <StatusBadge status={selectedIncident.status} />
              </View>
              <Text style={styles.detailCategory}>{cat?.label ?? selectedIncident.category}</Text>
              <View style={[styles.severityPill, { backgroundColor: (cat?.color ?? Colors.info) + '20' }]}>
                <Text style={[styles.severityText, { color: cat?.color ?? Colors.info }]}>{selectedIncident.severity?.toUpperCase()}</Text>
              </View>
              <Text style={styles.fieldLabel}>Description</Text>
              <Text style={styles.fieldValue}>{selectedIncident.description}</Text>
              <Text style={styles.fieldLabel}>Location</Text>
              <Text style={styles.fieldValue}>{selectedIncident.zoneId ?? 'Not specified'}{selectedIncident.lat ? ` · ${selectedIncident.lat.toFixed(4)}, ${selectedIncident.lng?.toFixed(4)}` : ''}</Text>
              <Text style={styles.fieldLabel}>Reported By</Text>
              <Text style={styles.fieldValue}>{selectedIncident.reportedByName || (selectedIncident as any).reportedBy}</Text>
            </Card>

            {/* Escalation Path */}
            <Card>
              <Text style={styles.sectionTitle}>Escalation Path</Text>
              <View style={styles.escalationChain}>
                <EscalationStep icon="🙋" label="Volunteer" status="done" />
                <View style={styles.escalationArrow}><Text style={styles.arrow}>→</Text></View>
                <EscalationStep icon="👥" label="Group Leader" status={selectedIncident.assignedLeader ? 'done' : 'pending'} />
                <View style={styles.escalationArrow}><Text style={styles.arrow}>→</Text></View>
                <EscalationStep icon="🏛️" label="Zonal Head" status={selectedIncident.status === 'Escalated' ? 'active' : selectedIncident.status === 'Closed' ? 'done' : 'pending'} />
              </View>
            </Card>

            {/* Response Notes */}
            {(selectedIncident.responseNotes?.length ?? 0) > 0 && (
              <Card>
                <Text style={styles.sectionTitle}>Response Notes</Text>
                {selectedIncident.responseNotes?.map((n, i) => (
                  <Text key={i} style={styles.responseNote}>• {n}</Text>
                ))}
              </Card>
            )}

            {/* Zonal Actions */}
            <Card>
              <Text style={styles.sectionTitle}>Zonal Action</Text>
              <TextInput
                style={styles.noteInput}
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={3}
                placeholder="Add closure notes or resolution details..."
                placeholderTextColor={Colors.textMuted}
              />
              <View style={styles.actionsCol}>
                {selectedIncident.status !== 'Closed' && selectedIncident.status !== 'Resolved' && (
                  <Button label="Close Incident" onPress={() => handleClose(selectedIncident)} loading={updating} variant="success" fullWidth />
                )}
                {(selectedIncident.status === 'Closed' || selectedIncident.status === 'Resolved') && (
                  <Text style={styles.closedNote}>✅ Incident closed.</Text>
                )}
              </View>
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
        <Text style={styles.headerTitle}>Incidents</Text>
        <TouchableOpacity style={styles.toggleBtn} onPress={() => setShowDemo(v => !v)}>
          <Text style={styles.toggleBtnText}>{showDemo ? '→ Live' : '→ Demo'}</Text>
        </TouchableOpacity>
      </View>

      {showDemo && <View style={styles.demoBanner}><Text style={styles.demoText}>⚠️ Demo incident data</Text></View>}

      {/* Status Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContent}>
        {['all', ...INCIDENT_STATUSES].map(s => (
          <TouchableOpacity key={s} style={[styles.filterChip, filterStatus === s && styles.filterChipActive]} onPress={() => setFilterStatus(s)}>
            <Text style={[styles.filterText, filterStatus === s && styles.filterTextActive]}>{s === 'all' ? 'All' : s}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState icon="🚨" title="No incidents" description="No incidents match the selected filter." />
        ) : (
          <View style={styles.list}>
            {filtered.map((inc, i) => {
              const cat = INCIDENT_CATEGORIES.find(c => c.id === inc.category);
              return (
                <TouchableOpacity key={i} style={[styles.incCard, inc.severity === 'critical' && styles.incCardCritical]} onPress={() => setSelected(inc.incidentId)} activeOpacity={0.8}>
                  <View style={[styles.incStripe, { backgroundColor: cat?.color ?? Colors.textMuted }]} />
                  <View style={styles.incBody}>
                    <View style={styles.incRow}>
                      <Text style={styles.incId}>{inc.incidentId}</Text>
                      <StatusBadge status={inc.severity} size="sm" />
                      <StatusBadge status={inc.status as string} size="sm" />
                    </View>
                    <Text style={styles.incCategory}>{cat?.label ?? inc.category}</Text>
                    <Text style={styles.incDesc} numberOfLines={2}>{inc.description}</Text>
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

function EscalationStep({ icon, label, status }: { icon: string; label: string; status: 'done' | 'active' | 'pending' }) {
  return (
    <View style={[escStyles.step, status === 'active' && escStyles.stepActive]}>
      <Text style={escStyles.icon}>{icon}</Text>
      <Text style={[escStyles.label, status === 'done' && escStyles.labelDone]}>{label}</Text>
      {status === 'done' && <Text style={escStyles.check}>✓</Text>}
    </View>
  );
}

const escStyles = StyleSheet.create({
  step: { alignItems: 'center', padding: Spacing.sm, borderRadius: BorderRadius.md, minWidth: 70 },
  stepActive: { backgroundColor: Colors.warningLight },
  icon: { fontSize: 20 },
  label: { fontSize: 10, color: Colors.textMuted, textAlign: 'center', marginTop: 2 },
  labelDone: { color: Colors.success },
  check: { fontSize: 12, color: Colors.success },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.dark, borderBottomWidth: 1, borderBottomColor: '#1A2A26' },
  back: { color: Colors.accent, fontSize: Typography.fontSizeSM, marginRight: Spacing.md },
  headerTitle: { flex: 1, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  toggleBtn: { backgroundColor: 'rgba(255,255,255,0.1)', paddingVertical: 4, paddingHorizontal: 10, borderRadius: BorderRadius.full },
  toggleBtnText: { color: Colors.textOnDark, fontSize: Typography.fontSizeXS },
  demoBanner: { backgroundColor: '#FFF8E1', padding: Spacing.sm, alignItems: 'center' },
  demoText: { fontSize: Typography.fontSizeXS, color: '#795548' },
  filterScroll: { maxHeight: 44, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  filterContent: { paddingHorizontal: Spacing.md, gap: Spacing.sm, alignItems: 'center' },
  filterChip: { paddingVertical: 5, paddingHorizontal: 12, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border },
  filterChipActive: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  filterText: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  filterTextActive: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  scroll: { flex: 1 },
  list: { padding: Spacing.md, gap: Spacing.sm },
  incCard: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  incCardCritical: { borderColor: Colors.emergency },
  incStripe: { width: 5 },
  incBody: { flex: 1, padding: Spacing.md, gap: 4 },
  incRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, alignItems: 'center' },
  incId: { flex: 1, fontSize: Typography.fontSizeXS, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  incCategory: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, textTransform: 'capitalize' },
  incDesc: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, lineHeight: 18 },
  content: { padding: Spacing.lg, gap: Spacing.md },
  detailHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, gap: Spacing.md },
  detailId: { flex: 1, fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  detailCategory: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  severityPill: { paddingVertical: 3, paddingHorizontal: 10, borderRadius: BorderRadius.full, alignSelf: 'flex-start', marginBottom: Spacing.md },
  severityText: { fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightBold },
  fieldLabel: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium, marginBottom: 2, marginTop: Spacing.sm },
  fieldValue: { fontSize: Typography.fontSizeMD, color: Colors.textPrimary },
  sectionTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.md },
  escalationChain: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  escalationArrow: {},
  arrow: { fontSize: Typography.fontSizeLG, color: Colors.textMuted },
  responseNote: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, lineHeight: 20, paddingVertical: 2 },
  noteInput: { backgroundColor: Colors.surfaceAlt, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, fontSize: Typography.fontSizeMD, color: Colors.textPrimary, minHeight: 80, textAlignVertical: 'top', marginBottom: Spacing.md },
  actionsCol: { gap: Spacing.sm },
  closedNote: { color: Colors.success, textAlign: 'center', paddingVertical: Spacing.md, fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightMedium },
});
