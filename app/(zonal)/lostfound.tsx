/**
 * KumbhSevak — Lost & Found Case Management
 * Privacy-first: sensitive details restricted to authorized users.
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthState } from '../../hooks/useAuth';
import { getAllLostFoundCases, createLostFoundCase } from '../../lib/firebase/firestore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import type { LostFoundCase } from '../../types';
import { v4 as uuid } from 'uuid';

export default function LostFoundScreen() {
  const { user, profile } = useAuthState();
  const [cases, setCases] = useState<LostFoundCase[]>([]);
  const [creating, setCreating] = useState(false);
  const [type, setType] = useState<'lost' | 'found'>('lost');
  const [description, setDescription] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [lastSeen, setLastSeen] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { if (user) loadCases(); }, [user]);

  async function loadCases() {
    setLoading(true);
    try {
      const all = await getAllLostFoundCases();
      setCases(all);
    } catch {}
    finally { setLoading(false); }
  }

  async function handleCreate() {
    if (!description.trim()) { Alert.alert('Required', 'Please provide a description.'); return; }
    setSubmitting(true);
    try {
      const caseId = `LF-2027-${String(Date.now()).slice(-5)}`;
      await createLostFoundCase({
        caseId,
        type,
        description: description.trim(),
        age: age ? parseInt(age) : undefined,
        gender: gender.trim() || undefined,
        lastSeenLocation: lastSeen.trim() || undefined,
        reportedBy: user!.uid,
        reportedByName: profile!.fullName,
        status: 'open',
        authorizedContactOnly: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      Alert.alert('Case Created', `Case ID: ${caseId}\n\nSensitive details are restricted to authorized officers only.`);
      setCreating(false);
      setDescription(''); setAge(''); setGender(''); setLastSeen('');
      loadCases();
    } catch {
      Alert.alert('Error', 'Failed to create case.');
    } finally {
      setSubmitting(false);
    }
  }

  if (creating) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setCreating(false)}><Text style={styles.back}>✕ Cancel</Text></TouchableOpacity>
          <Text style={styles.headerTitle}>New L&F Case</Text>
        </View>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Card>
              <View style={styles.privacyNote}>
                <Text style={styles.privacyText}>🔒 Sensitive personal information will be restricted to authorized officers only. Do not enter Aadhaar or financial details.</Text>
              </View>

              <Text style={styles.fieldLabel}>Case Type *</Text>
              <View style={styles.typeRow}>
                <TouchableOpacity style={[styles.typeBtn, type === 'lost' && styles.typeBtnActive]} onPress={() => setType('lost')}>
                  <Text style={[styles.typeBtnText, type === 'lost' && styles.typeBtnTextActive]}>Missing Person</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.typeBtn, type === 'found' && styles.typeBtnActive]} onPress={() => setType('found')}>
                  <Text style={[styles.typeBtnText, type === 'found' && styles.typeBtnTextActive]}>Found Person</Text>
                </TouchableOpacity>
              </View>

              <Input label="Description *" value={description} onChangeText={setDescription} multiline numberOfLines={3} placeholder="Physical description — clothing, features (no names or ID numbers)" required />
              <Input label="Approximate Age" value={age} onChangeText={setAge} keyboardType="numeric" placeholder="e.g. 8, 65" containerStyle={{ marginTop: Spacing.md }} />
              <Input label="Gender" value={gender} onChangeText={setGender} placeholder="e.g. Male, Female, Not specified" containerStyle={{ marginTop: Spacing.md }} />
              <Input label="Last Seen Location" value={lastSeen} onChangeText={setLastSeen} placeholder="e.g. Near Ramkund Gate 3" containerStyle={{ marginTop: Spacing.md }} />

              <Button label="Create Case" onPress={handleCreate} loading={submitting} fullWidth style={{ marginTop: Spacing.xl }} variant="primary" />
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
        <Text style={styles.headerTitle}>Lost & Found</Text>
        <TouchableOpacity style={styles.createBtn} onPress={() => setCreating(true)}>
          <Text style={styles.createBtnText}>+ New Case</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.privacyBanner}>
        <Text style={styles.privacyBannerText}>🔒 Sensitive case details are restricted to authorized officers. Public display is limited to general descriptions only.</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {cases.length === 0 ? (
          <EmptyState icon="🔍" title="No cases" description="Lost and found cases will appear here. All sensitive information is access-controlled." actionLabel="Create Case" onAction={() => setCreating(true)} />
        ) : (
          <View style={styles.list}>
            {cases.map((c, i) => (
              <View key={c.id ?? i} style={styles.caseCard}>
                <View style={[styles.caseType, c.type === 'lost' ? styles.caseTypeLost : styles.caseTypeFound]}>
                  <Text style={styles.caseTypeText}>{c.type === 'lost' ? '🔴 MISSING' : '🟢 FOUND'}</Text>
                </View>
                <View style={styles.caseBody}>
                  <Text style={styles.caseId}>{c.caseId}</Text>
                  <Text style={styles.caseDesc} numberOfLines={2}>{c.description}</Text>
                  {c.age && <Text style={styles.caseMeta}>Age: ~{c.age}{c.gender ? ` · ${c.gender}` : ''}</Text>}
                  {c.lastSeenLocation && <Text style={styles.caseMeta}>Last seen: {c.lastSeenLocation}</Text>}
                  <View style={styles.caseFooter}>
                    <StatusBadge status={c.status} size="sm" />
                    <Text style={styles.caseRestricted}>🔒 Details restricted</Text>
                  </View>
                </View>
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
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.dark, borderBottomWidth: 1, borderBottomColor: '#1A2A26' },
  back: { color: Colors.accent, fontSize: Typography.fontSizeSM, marginRight: Spacing.md },
  headerTitle: { flex: 1, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  createBtn: { backgroundColor: Colors.secondary, paddingVertical: 6, paddingHorizontal: 14, borderRadius: BorderRadius.full },
  createBtnText: { color: '#FFF', fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold },
  privacyBanner: { backgroundColor: Colors.infoLight, padding: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  privacyBannerText: { fontSize: Typography.fontSizeXS, color: Colors.info, lineHeight: 16, textAlign: 'center' },
  scroll: { flex: 1 },
  list: { padding: Spacing.md, gap: Spacing.sm },
  caseCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border, flexDirection: 'row' },
  caseType: { width: 80, alignItems: 'center', justifyContent: 'center' },
  caseTypeLost: { backgroundColor: Colors.errorLight },
  caseTypeFound: { backgroundColor: Colors.successLight },
  caseTypeText: { fontSize: 10, fontWeight: Typography.fontWeightBold, textAlign: 'center' },
  caseBody: { flex: 1, padding: Spacing.md, gap: 4 },
  caseId: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.textMuted },
  caseDesc: { fontSize: Typography.fontSizeMD, color: Colors.textPrimary, lineHeight: 20 },
  caseMeta: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  caseFooter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginTop: 4 },
  caseRestricted: { fontSize: 10, color: Colors.info },
  content: { padding: Spacing.lg },
  privacyNote: { backgroundColor: Colors.infoLight, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.lg },
  privacyText: { fontSize: Typography.fontSizeXS, color: Colors.info, lineHeight: 18 },
  fieldLabel: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary, marginBottom: Spacing.sm },
  typeRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  typeBtn: { flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center' },
  typeBtnActive: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  typeBtnText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  typeBtnTextActive: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
});
