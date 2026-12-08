/**
 * KumbhSevak — Volunteer Location Map
 * Uses Expo Location for GPS. Shows duty location and current position.
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { useAuthState } from '../../hooks/useAuth';
import { updateVolunteerLocation } from '../../lib/firebase/firestore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { ZONES, NASHIK_CENTER, APP_CONFIG } from '../../constants/Config';
import { DEMO_VOLUNTEERS } from '../../constants/DemoData';

export default function VolunteerMapScreen() {
  const { user, profile } = useAuthState();
  const [location, setLocation] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);
  const [sharing, setSharing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [nearbyVolunteers] = useState(DEMO_VOLUNTEERS.filter(v => v.zone === profile?.assignedZone).slice(0, 5));

  const assignedZone = profile?.assignedZone ? ZONES.find(z => z.id === profile.assignedZone) : null;

  async function requestLocation() {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to share your position with your team.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude, accuracy: loc.coords.accuracy ?? undefined });
      setLastUpdated(new Date());

      if (sharing && user && profile) {
        await updateVolunteerLocation({
          uid: user.uid,
          volunteerName: profile.fullName,
          lat: loc.coords.latitude,
          lng: loc.coords.longitude,
          accuracy: loc.coords.accuracy ?? undefined,
          zoneId: profile.assignedZone,
          status: 'active',
          isDemo: false,
          updatedAt: new Date().toISOString(),
        });
      }
    } catch {
      Alert.alert('Error', 'Failed to get location. Please ensure location services are enabled.');
    } finally {
      setLoading(false);
    }
  }

  async function toggleSharing() {
    if (!sharing) {
      await requestLocation();
    }
    setSharing(v => !v);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {APP_CONFIG.demoMode && <DemoBanner />}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Location</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Map Placeholder */}
        <View style={styles.mapPlaceholder}>
          <View style={styles.mapBackground}>
            {/* Simplified SVG-style map visualization */}
            <Text style={styles.mapTitle}>📍 Nashik Kumbh Mela Area</Text>
            <View style={styles.mapZones}>
              {ZONES.map(z => (
                <View key={z.id} style={[styles.mapZoneChip, { borderColor: z.color }]}>
                  <View style={[styles.mapZoneDot, { backgroundColor: z.color }]} />
                  <Text style={styles.mapZoneName}>{z.name}</Text>
                </View>
              ))}
            </View>
            {location ? (
              <Text style={styles.mapCoords}>Your location: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}</Text>
            ) : (
              <Text style={styles.mapNoLocation}>Location not yet acquired</Text>
            )}
            <Text style={styles.mapNote}>
              ℹ️ Interactive map requires web browser or native build with Leaflet/MapView integration
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          {/* Location Status */}
          <Card>
            <Text style={styles.sectionTitle}>Location Status</Text>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, sharing ? styles.dotActive : styles.dotOff]} />
              <Text style={styles.statusText}>{sharing ? 'Sharing with group leader' : 'Not sharing'}</Text>
            </View>
            {location && (
              <Text style={styles.coordsText}>
                Lat: {location.lat.toFixed(5)} · Lng: {location.lng.toFixed(5)}
                {location.accuracy ? ` · ±${location.accuracy.toFixed(0)}m` : ''}
              </Text>
            )}
            {lastUpdated && <Text style={styles.updatedText}>Last updated: {lastUpdated.toLocaleTimeString()}</Text>}

            <View style={styles.buttonRow}>
              <Button label={loading ? 'Getting...' : '📍 Refresh'} onPress={requestLocation} loading={loading} variant="outline" size="sm" />
              <Button
                label={sharing ? '🔴 Stop Sharing' : '🟢 Share Location'}
                onPress={toggleSharing}
                variant={sharing ? 'danger' : 'primary'}
                size="sm"
              />
            </View>
          </Card>

          {/* Assigned Duty Location */}
          {assignedZone && (
            <Card>
              <Text style={styles.sectionTitle}>Assigned Duty Location</Text>
              <View style={[styles.dutyZoneCard, { borderLeftColor: assignedZone.color }]}>
                <Text style={styles.dutyZoneName}>{assignedZone.name}</Text>
                <Text style={styles.dutyZoneCoords}>
                  {assignedZone.lat.toFixed(4)}, {assignedZone.lng.toFixed(4)}
                </Text>
                {location && (
                  <Text style={styles.dutyDistance}>
                    Your zone is at approximately {calculateApproxDistance(location.lat, location.lng, assignedZone.lat, assignedZone.lng)} km
                  </Text>
                )}
              </View>
            </Card>
          )}

          {/* Nearby Volunteers (Demo) */}
          <Card>
            <Text style={styles.sectionTitle}>Nearby Team Members</Text>
            <Text style={styles.demoNote}>⚠️ Showing simulated demo locations</Text>
            {nearbyVolunteers.length === 0 ? (
              <Text style={styles.emptyText}>No nearby volunteers in your zone.</Text>
            ) : (
              nearbyVolunteers.map((v, i) => (
                <View key={i} style={styles.volunteerRow}>
                  <View style={[styles.volunteerDot, v.status === 'on_duty' ? styles.dotActive : styles.dotOff]} />
                  <Text style={styles.volunteerName}>{v.name}</Text>
                  <Text style={styles.volunteerStatus}>{v.status === 'on_duty' ? 'On Duty' : 'Available'}</Text>
                </View>
              ))
            )}
          </Card>

          {/* Privacy Notice */}
          <View style={styles.privacyBox}>
            <Text style={styles.privacyText}>
              🔒 Your location is shared only with your assigned group leader when you enable sharing. It is never shared publicly and is not retained beyond your duty session.
            </Text>
          </View>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function calculateApproxDistance(lat1: number, lng1: number, lat2: number, lng2: number): string {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return dist.toFixed(1);
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  scroll: { flex: 1 },
  mapPlaceholder: { margin: Spacing.md, borderRadius: BorderRadius.lg, overflow: 'hidden' },
  mapBackground: { backgroundColor: Colors.dark, padding: Spacing.xl, minHeight: 220, gap: Spacing.md },
  mapTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  mapZones: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  mapZoneChip: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 10, borderRadius: BorderRadius.full, borderWidth: 1, gap: 6 },
  mapZoneDot: { width: 8, height: 8, borderRadius: 4 },
  mapZoneName: { fontSize: 11, color: Colors.textOnDark, opacity: 0.9 },
  mapCoords: { fontSize: Typography.fontSizeXS, color: Colors.accent },
  mapNoLocation: { fontSize: Typography.fontSizeXS, color: 'rgba(255,255,255,0.5)' },
  mapNote: { fontSize: 11, color: 'rgba(255,255,255,0.4)', lineHeight: 16 },
  content: { paddingHorizontal: Spacing.md, gap: Spacing.md },
  sectionTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.md },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.sm },
  statusDot: { width: 12, height: 12, borderRadius: 6 },
  dotActive: { backgroundColor: Colors.success },
  dotOff: { backgroundColor: Colors.textMuted },
  statusText: { fontSize: Typography.fontSizeMD, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium },
  coordsText: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, marginBottom: 4 },
  updatedText: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, marginBottom: Spacing.md },
  buttonRow: { flexDirection: 'row', gap: Spacing.sm },
  dutyZoneCard: { borderLeftWidth: 4, paddingLeft: Spacing.md, gap: 4 },
  dutyZoneName: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  dutyZoneCoords: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  dutyDistance: { fontSize: Typography.fontSizeSM, color: Colors.secondary },
  demoNote: { fontSize: Typography.fontSizeXS, color: '#795548', backgroundColor: '#FFF8E1', padding: Spacing.sm, borderRadius: BorderRadius.sm, marginBottom: Spacing.md },
  emptyText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  volunteerRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: Spacing.md },
  volunteerDot: { width: 10, height: 10, borderRadius: 5 },
  volunteerName: { flex: 1, fontSize: Typography.fontSizeSM, color: Colors.textPrimary },
  volunteerStatus: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  privacyBox: { backgroundColor: Colors.infoLight, borderRadius: BorderRadius.md, padding: Spacing.md },
  privacyText: { fontSize: Typography.fontSizeXS, color: Colors.info, lineHeight: 18 },
});
