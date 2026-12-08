/**
 * KumbhSevak — Volunteer SOS / Emergency Screen
 * Critical safety feature. Prominent, fast, multilingual.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useAuthState } from '../../hooks/useAuth';
import { createIncident, createNotification } from '../../lib/firebase/firestore';
import { Input } from '../../components/ui/Input';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/Colors';
import { INCIDENT_CATEGORIES, ZONES } from '../../constants/Config';
import { EMERGENCY_PHRASES } from '../../lib/translation/service';
import { v4 as uuid } from 'uuid';

export default function SOSScreen() {
  const router = useRouter();
  const { user, profile } = useAuthState();
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [incidentId, setIncidentId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const lang = (profile?.language ?? 'en') as 'en' | 'hi' | 'mr';

  async function handleSOS() {
    if (!category) { setErrors({ category: 'Please select an emergency category' }); return; }
    if (!description.trim()) { setErrors({ description: 'Please describe the emergency' }); return; }
    setErrors({});

    Alert.alert(
      '🆘 Confirm Emergency Report',
      'This will immediately alert your Group Leader and Zonal Head. Only use for genuine emergencies.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Send SOS', style: 'destructive', onPress: submitSOS },
      ]
    );
  }

  async function submitSOS() {
    setLoading(true);
    try {
      let lat: number | undefined;
      let lng: number | undefined;

      try {
        const perm = await Location.requestForegroundPermissionsAsync();
        if (perm.granted) {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
          lat = loc.coords.latitude;
          lng = loc.coords.longitude;
        }
      } catch {
        // Location unavailable — proceed without it
      }

      const cat = INCIDENT_CATEGORIES.find(c => c.id === category);
      const iid = `INC-2027-${String(Date.now()).slice(-5)}`;
      setIncidentId(iid);

      await createIncident({
        incidentId: iid,
        category,
        description: description.trim(),
        severity: (cat?.severity ?? 'medium') as any,
        status: 'Reported',
        reportedBy: user?.uid ?? '',
        reportedByName: profile?.fullName ?? 'Unknown',
        reportedByRole: 'volunteer',
        zoneId: profile?.assignedZone,
        lat,
        lng,
        responseNotes: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDemo: false,
      });

      // Notify group leader if assigned
      if (profile?.groupLeaderUid) {
        await createNotification({
          recipientUid: profile.groupLeaderUid,
          type: 'sos',
          title: `🆘 SOS: ${cat?.label ?? category}`,
          body: `${profile.fullName} has reported an emergency: ${description.trim().slice(0, 100)}`,
          relatedId: iid,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }

      setSubmitted(true);
    } catch (e) {
      Alert.alert('Error', 'Failed to submit emergency report. Please try calling your group leader directly.');
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}><Text style={{ fontSize: 48 }}>✅</Text></View>
          <Text style={styles.successTitle}>Emergency Reported</Text>
          <Text style={styles.successSubtitle}>Incident ID: {incidentId}</Text>
          <Text style={styles.successBody}>
            Your group leader and zonal head have been alerted. Stay at your current location if safe to do so.
          </Text>
          <View style={styles.successActions}>
            <TouchableOpacity style={styles.successBtn} onPress={() => router.back()}>
              <Text style={styles.successBtnText}>Return to Dashboard</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.emergencyNote}>If immediate danger, call emergency services: 112</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>✕ Close</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🆘 Emergency Report</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            For immediate life-threatening emergencies, call 112 first.{'\n'}Use this form to alert your team and log the incident.
          </Text>
        </View>

        {/* Category Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Emergency Category *</Text>
          {errors.category && <Text style={styles.fieldError}>{errors.category}</Text>}
          <View style={styles.categoryGrid}>
            {INCIDENT_CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryCard, category === cat.id && styles.categoryCardSelected, { borderColor: category === cat.id ? cat.color : Colors.border }]}
                onPress={() => setCategory(cat.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.categoryDot, { backgroundColor: cat.color }]} />
                <Text style={[styles.categoryLabel, category === cat.id && { color: cat.color, fontWeight: Typography.fontWeightBold }]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Input
            label="Describe the Emergency *"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            placeholder="Describe what is happening, where you are, and how many people are affected..."
            error={errors.description}
          />
        </View>

        {/* Quick Phrases */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Phrases ({lang.toUpperCase()})</Text>
          <View style={styles.phrasesWrap}>
            {EMERGENCY_PHRASES[lang].map((phrase, i) => (
              <TouchableOpacity
                key={i}
                style={styles.phraseChip}
                onPress={() => setDescription(prev => prev ? prev + ' ' + phrase : phrase)}
              >
                <Text style={styles.phraseText}>{phrase}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* SOS Button */}
        <View style={styles.sosContainer}>
          <TouchableOpacity
            style={[styles.sosButton, loading && styles.sosButtonDisabled]}
            onPress={handleSOS}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" size="large" />
            ) : (
              <>
                <Text style={styles.sosBigIcon}>🆘</Text>
                <Text style={styles.sosButtonText}>SEND SOS</Text>
                <Text style={styles.sosButtonSubtext}>Alert Group Leader & Zonal Head</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.footerNote}>
          Your location will be automatically captured if permission is granted. Emergency reports are logged with timestamps for accountability.
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { width: 60 },
  backText: { color: Colors.textMuted, fontSize: Typography.fontSizeSM },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  scroll: { flex: 1 },
  warningBanner: { backgroundColor: Colors.emergencyLight, padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.emergency + '40' },
  warningText: { fontSize: Typography.fontSizeSM, color: Colors.emergency, lineHeight: 20, fontWeight: Typography.fontWeightMedium, textAlign: 'center' },
  section: { padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  sectionTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.md },
  fieldError: { color: Colors.error, fontSize: Typography.fontSizeXS, marginBottom: Spacing.sm },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  categoryCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1.5, backgroundColor: Colors.surface, gap: Spacing.sm, minWidth: '45%', flex: 1 },
  categoryCardSelected: { backgroundColor: '#FFF5F5' },
  categoryDot: { width: 10, height: 10, borderRadius: 5 },
  categoryLabel: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, flex: 1 },
  phrasesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  phraseChip: { paddingVertical: 6, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceAlt, borderWidth: 1, borderColor: Colors.border },
  phraseText: { fontSize: Typography.fontSizeXS, color: Colors.textSecondary },
  sosContainer: { padding: Spacing['2xl'], alignItems: 'center' },
  sosButton: { width: 180, height: 180, borderRadius: 90, backgroundColor: Colors.emergency, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, ...Shadows.lg, shadowColor: Colors.emergency, shadowOpacity: 0.5 },
  sosButtonDisabled: { opacity: 0.6 },
  sosBigIcon: { fontSize: 48 },
  sosButtonText: { fontSize: 22, fontWeight: Typography.fontWeightExtraBold, color: '#FFF', letterSpacing: 2 },
  sosButtonSubtext: { fontSize: 11, color: 'rgba(255,255,255,0.8)', textAlign: 'center' },
  footerNote: { paddingHorizontal: Spacing['2xl'], fontSize: Typography.fontSizeXS, color: Colors.textMuted, textAlign: 'center', lineHeight: 18 },
  successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing['2xl'], gap: Spacing.lg },
  successIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.successLight, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontSize: Typography.fontSize2XL, fontWeight: Typography.fontWeightBold, color: Colors.success },
  successSubtitle: { fontSize: Typography.fontSizeMD, color: Colors.textMuted },
  successBody: { fontSize: Typography.fontSizeMD, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, maxWidth: 320 },
  successActions: { width: '100%', gap: Spacing.md },
  successBtn: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, alignItems: 'center' },
  successBtnText: { color: '#FFF', fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold },
  emergencyNote: { fontSize: Typography.fontSizeSM, color: Colors.error, fontWeight: Typography.fontWeightBold },
});
