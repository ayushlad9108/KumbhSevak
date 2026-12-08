/**
 * KumbhSevak — Leader Incident Management
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthState } from '../../hooks/useAuth';
import { getAllIncidents, updateIncident, createNotification, writeAuditLog } from '../../lib/firebase/firestore';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { DEMO_INCIDENTS } from '../../constants/DemoData';
import { INCIDENT_CATEGORIES } from '../../constants/Config';
import type { Incident } from '../../types';

export default function LeaderIncidentsScreen() {
  const { user, profile } = useAuthState();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [responseNote, setResponseNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [showDemo, setShowDemo] = useState(true);

  useEffect(() => {
    if (user) loadIncidents();
  }, [user]);

  async function loadIncidents() {
    try {
      const all = await getAllIncidents();
      setIncidents(all);
    } catch {}
  }

  const displayIncidents = showDemo
    ? DEMO_INCIDENTS.map(d => ({ ...d, id: d.incidentId, reportedByRole: 'volunteer' as const, reportedByName: d.reportedBy, reportedBy: '', responseNotes: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as unknown as Incident))
    : incidents;

  const selectedIncident = displayIncidents.find(i => i.id === selected || i.incidentId === selected);

  async function handleAcknowledge(inc: Incident) {
    if (showDemo) { Alert.alert('Demo Mode', 'Connect to Firebase to acknowledge real incidents.'); return; }
    setUpdating(true);
    try {
      await updateIncident(inc.id, {
        status: 'Acknowledged',
        assignedLeader: user?.uid,
        assignedLeaderName: profile?.fullName,
        acknowledgedAt: new Date().toISOString(),
      });
      await writeAuditLog({ action: 'incident_acknowledged', actorUid: user!.uid, actorName: profile!.fullName, actorRole: 'leader', details: { incidentId: inc.incidentId } });
      loadIncidents();
    } catch { Alert.alert('Error', 'Failed to acknowledge.'); }
    finally { setUpdating(false); }
  }

  async function handleEscalate(inc: Incident) {
    Alert.alert('Escalate to Zonal Head', 'This will escalate the incident to the Zonal Head for intervention.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Escalate', style: 'destructive', onPress: async () => {
          if (showDemo) { Alert.alert('Demo Mode', 'Escalation simulated.'); return; }
          setUpdating(true);
          try {
            await updateIncident(inc.id, {
              status: 'Escalated',
              responseNotes: [...(inc.responseNotes ?? []), `[Escalated by ${profile?.fullName}] ${responseNote}`],
            });
            loadIncidents();
          } catch { Alert.alert('Error', 'Escalation failed.'); }
          finally { setUpdating(false); }
        }
      },
    ]);
  }

  async function handleResolve(inc: Incident) {
    if (!responseNote.trim()) { Alert.alert('Required', 'Please add resolution details before closing.'); return; }
    if (showDemo) { Alert.alert('Demo Mode', 'Resolution simulated.'); return; }
    setUpdating(true);
    try {
      await updateIncident(inc.id, {
        status: 'Resolved',
        resolutionDetails: responseNote,
        resolvedAt: new Date().toISOString(),
      });
      await writeAuditLog({ action: 'incident_resolved', actorUid: user!.uid, actorName: profile!.fullName, actorRole: 'leader', details: { incidentId: inc.incidentId, resolution: responseNote } });
      setSelected(null);
      setResponseNote('');
      loadIncidents();
    } catch { Alert.alert('Error', 'Failed to resolve.'); }
    finally { setUpdating(false); }
  }

  if (selectedIncident) {
    const cat = INCIDENT_CATEGORIES.find(c => c.id === selectedIncident.category);
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setSelected(null)}><Text style={styles.back}>← Back</Text></TouchableOpacity>
          <Text style={styles.headerTitle}>Incident Details</Text>
        </View>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Card>
              <View style={styles.incidentHeader}>
                <Text style={styles.incidentId}>{selectedIncident.incidentId}</Text>
                <StatusBadge status={selectedIncident.status} />
              </View>
              <Text style={styles.incidentCategory}>{cat?.label ?? selectedIncident.category}</Text>
              <View style={[styles.severityTag, { backgroundColor: (cat?.color ?? Colors.info) + '20' }]}>
                <Text style={[styles.severityText, { color: cat?.color ?? Colors.info }]}>
                  Severity: {selectedIncident.severity?.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.fieldLabel}>Description</Text>
              <Text style={styles.fieldValue}>{selectedIncident.description}</Text>
              <Text style={styles.fieldLabel}>Reported By</Text>
              <Text style={styles.fieldValue}>{selectedIncident.reportedByName || (selectedIncident as any).reportedBy}</Text>
              <Text style={styles.fieldLabel}>Zone</Text>
              <Text style={styles.fieldValue}>{selectedIncident.zoneId ?? 'Not specified'}</Text>
              {selectedIncident.lat && <Text style={styles.fieldValue}>📍 {selectedIncident.lat.toFixed(4)}, {selectedIncident.lng?.toFixed(4)}</Text>}
            </Card>

            {/* Response Note */}
            <Card>
              <Text style={styles.fieldLabel}>Add Response Note</Text>
              <TextInput
                style={styles.noteInput}
                value={responseNote}
                onChangeText={setResponseNote}
                multiline
                numberOfLines={3}
                placeholder="Describe your response and actions taken..."
                placeholderTextColor={Colors.textMuted}
              />
            </Card>

            {/* Actions */}
            <Card>
              <Text style={styles.fieldLabel}>Actions</Text>
              <View style={styles.actionsCol}>
                {selectedIncident.status === 'Reported' && (
                  <Button label="Acknowledge Incident" onPress={() => handleAcknowledge(selectedIncident)} loading={updating} variant="primary" fullWidth />
                )}
                {(selectedIncident.status === 'Acknowledged' || selectedIncident.status === 'In Progress') && (
                  <>
                    <Button label="Escalate to Zonal Head" onPress={() => handleEscalate(selectedIncident)} loading={updating} variant="outline" fullWidth />
                    <Button label="Mark Resolved" onPress={() => handleResolve(selectedIncident)} loading={updating} variant="success" fullWidth />
                  </>
                )}
                {selectedIncident.status === 'Resolved' && (
                  <Text style={styles.resolvedNote}>✅ This incident has been resolved.</Text>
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
        <TouchableOpacity style={styles.toggleDemo} onPress={() => setShowDemo(v => !v)}>
          <Text style={styles.toggleDemoText}>{showDemo ? 'Live' : 'Demo'}</Text>
        </TouchableOpacity>
      </View>

      {showDemo && <View style={styles.demoBanner}><Text style={styles.demoBannerText}>⚠️ Showing demo incidents</Text></View>}

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {displayIncidents.length === 0 ? (
          <EmptyState icon="🚨" title="No incidents" description="Active incidents in your zone will appear here." />
        ) : (
          <View style={styles.list}>
            {displayIncidents.map((inc, i) => {
              const cat = INCIDENT_CATEGORIES.find(c => c.id === inc.category);
              return (
                <TouchableOpacity key={i} style={[styles.incCard, inc.severity === 'critical' && styles.incCardCritical]} onPress={() => setSelected(inc.incidentId)} activeOpacity={0.8}>
                  <View style={[styles.incStripe, { backgroundColor: cat?.color ?? Colors.textMuted }]} />
                  <View style={styles.incBody}>
                    <View style={styles.incRow}>
                      <Text style={styles.incId}>{inc.incidentId}</Text>
                      <StatusBadge status={inc.status as string} size="sm" />
                    </View>
                    <Text style={styles.incCategory}>{cat?.label}</Text>
                    <Text style={styles.incDesc} numberOfLines={2}>{inc.description}</Text>
                    <Text style={styles.incMeta}>Reported by: {inc.reportedByName || (inc as any).reportedBy}</Text>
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
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.dark, borderBottomWidth: 1, borderBottomColor: '#1A2A26', gap: Spacing.md },
  back: { color: Colors.accent, fontSize: Typography.fontSizeSM },
  headerTitle: { flex: 1, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  toggleDemo: { backgroundColor: 'rgba(255,255,255,0.1)', paddingVertical: 4, paddingHorizontal: 10, borderRadius: BorderRadius.full },
  toggleDemoText: { color: Colors.textOnDark, fontSize: Typography.fontSizeXS },
  demoBanner: { backgroundColor: '#FFF8E1', padding: Spacing.sm, alignItems: 'center' },
  demoBannerText: { fontSize: Typography.fontSizeXS, color: '#795548' },
  scroll: { flex: 1 },
  list: { padding: Spacing.md, gap: Spacing.sm },
  incCard: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  incCardCritical: { borderColor: Colors.emergency },
  incStripe: { width: 5 },
  incBody: { flex: 1, padding: Spacing.md, gap: 4 },
  incRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  incId: { flex: 1, fontSize: Typography.fontSizeXS, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  incCategory: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  incDesc: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, lineHeight: 18 },
  incMeta: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  content: { padding: Spacing.lg, gap: Spacing.md },
  incidentHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, gap: Spacing.md },
  incidentId: { flex: 1, fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  incidentCategory: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  severityTag: { paddingVertical: 4, paddingHorizontal: Spacing.sm, borderRadius: BorderRadius.sm, alignSelf: 'flex-start', marginBottom: Spacing.md },
  severityText: { fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightBold },
  fieldLabel: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium, marginBottom: 4, marginTop: Spacing.sm },
  fieldValue: { fontSize: Typography.fontSizeMD, color: Colors.textPrimary },
  noteInput: { backgroundColor: Colors.surfaceAlt, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, fontSize: Typography.fontSizeMD, color: Colors.textPrimary, minHeight: 80, textAlignVertical: 'top' },
  actionsCol: { gap: Spacing.sm },
  resolvedNote: { color: Colors.success, fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightMedium, textAlign: 'center', paddingVertical: Spacing.md },
});
