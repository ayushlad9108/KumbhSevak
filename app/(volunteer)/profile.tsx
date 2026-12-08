/**
 * KumbhSevak — Volunteer Profile
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import QRCode from 'react-qr-code';
import { useAuthState } from '../../hooks/useAuth';
import { signOutUser } from '../../lib/firebase/auth';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { ZONES, LANGUAGES, APP_CONFIG } from '../../constants/Config';

import { confirmAction } from '../../components/ui/ConfirmDialog';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile } = useAuthState();
  const [locationSharing, setLocationSharing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const zone = profile?.assignedZone ? ZONES.find(z => z.id === profile.assignedZone) : null;
  const lang = LANGUAGES.find(l => l.code === profile?.language);

  async function handleSignOut() {
    confirmAction('Sign Out', 'Are you sure you want to sign out?', async () => {
      setSigningOut(true);
      try {
        await signOutUser();
        router.replace('/(auth)/login');
      } catch {
        setSigningOut(false);
      }
    });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
      </View>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile Hero */}
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile?.fullName?.[0] ?? '?'}</Text>
          </View>
          <Text style={styles.name}>{profile?.fullName}</Text>
          {profile?.volunteerId && <Text style={styles.volunteerId}>{profile.volunteerId}</Text>}
          <View style={styles.badges}>
            <StatusBadge status={profile?.verificationStatus ?? 'unverified'} />
            {profile?.role && <StatusBadge status={profile.role} label={profile.role === 'volunteer' ? 'Volunteer' : profile.role === 'leader' ? 'Group Leader' : 'Zonal Head'} />}
          </View>
        </View>

        {/* Identity Card QR */}
        {profile?.volunteerId && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Digital Identity Card</Text>
            <View style={styles.qrRow}>
              <QRCode value={`KS_ID_${user?.uid}_${profile.volunteerId}`} size={100} />
              <View style={styles.qrInfo}>
                <Text style={styles.qrName}>{profile.fullName}</Text>
                <Text style={styles.qrId}>{profile.volunteerId}</Text>
                <Text style={styles.qrZone}>{zone?.name ?? 'Zone not assigned'}</Text>
                <Text style={styles.qrEvent}>Nashik Kumbh Mela 2027</Text>
                <StatusBadge status={profile.verificationStatus} size="sm" />
              </View>
            </View>
          </Card>
        )}

        {/* Assignment Info */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Assignment Details</Text>
          <InfoRow label="Assigned Zone" value={zone?.name ?? 'Not assigned'} />
          <InfoRow label="Group" value={profile?.assignedGroup ?? 'Not assigned'} />
          <InfoRow label="Language" value={lang?.nativeLabel ?? 'English'} />
          <InfoRow label="Email" value={user?.email ?? '-'} />
        </Card>

        {/* Location Sharing */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Location Sharing</Text>
          <Text style={styles.locationNote}>
            When enabled, your location is shared with your group leader only while on duty. You can disable this at any time.
          </Text>
          <View style={styles.locationToggle}>
            <View>
              <Text style={styles.locationToggleLabel}>Share Location While On Duty</Text>
              <Text style={styles.locationToggleSubtext}>{locationSharing ? 'Currently sharing' : 'Not sharing'}</Text>
            </View>
            <Switch value={locationSharing} onValueChange={setLocationSharing} trackColor={{ true: Colors.primary }} thumbColor={locationSharing ? Colors.accent : '#F4F3F4'} />
          </View>
          <TouchableOpacity style={styles.locationMapBtn} onPress={() => router.push('/(volunteer)/map')}>
            <Text style={styles.locationMapBtnText}>📍 View My Location on Map</Text>
          </TouchableOpacity>
        </Card>

        {/* Settings */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <TouchableOpacity style={styles.settingsRow}>
            <Text style={styles.settingsLabel}>🌐 Change Language</Text>
            <Text style={styles.settingsValue}>{lang?.nativeLabel} →</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingsRow} onPress={() => router.push('/(auth)/forgot-password')}>
            <Text style={styles.settingsLabel}>🔒 Change Password</Text>
            <Text style={styles.settingsArrow}>→</Text>
          </TouchableOpacity>
        </Card>

        {/* Sign Out */}
        <View style={[styles.section, { paddingHorizontal: Spacing.lg }]}>
          <Button label="Sign Out" onPress={handleSignOut} loading={signingOut} variant="outline" fullWidth />
        </View>

        {/* App Info */}
        <Text style={styles.footerNote}>
          {APP_CONFIG.appName} v1.0 • Prototype{'\n'}
          {APP_CONFIG.organization}{'\n'}
          Not for official deployment
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={infoStyles.row}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: { flexDirection: 'row', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  label: { flex: 1, fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  value: { flex: 2, fontSize: Typography.fontSizeSM, color: Colors.textPrimary, fontWeight: Typography.fontWeightMedium },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  scroll: { flex: 1 },
  hero: { backgroundColor: Colors.primary, alignItems: 'center', paddingVertical: Spacing['3xl'], gap: Spacing.sm },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  avatarText: { fontSize: Typography.fontSize3XL, fontWeight: Typography.fontWeightBold, color: Colors.primary },
  name: { fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  volunteerId: { fontSize: Typography.fontSizeSM, color: Colors.accent },
  badges: { flexDirection: 'row', gap: Spacing.sm },
  section: { marginHorizontal: Spacing.md, marginTop: Spacing.md },
  sectionTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.md },
  qrRow: { flexDirection: 'row', gap: Spacing.lg, alignItems: 'center' },
  qrInfo: { flex: 1, gap: 4 },
  qrName: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  qrId: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  qrZone: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  qrEvent: { fontSize: Typography.fontSizeXS, color: Colors.secondary, fontWeight: Typography.fontWeightMedium },
  locationNote: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, lineHeight: 20, marginBottom: Spacing.md },
  locationToggle: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, marginBottom: Spacing.md },
  locationToggleLabel: { fontSize: Typography.fontSizeMD, color: Colors.textPrimary, flex: 1 },
  locationToggleSubtext: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  locationMapBtn: { borderWidth: 1, borderColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: Spacing.sm, alignItems: 'center' },
  locationMapBtnText: { color: Colors.primary, fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium },
  settingsRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  settingsLabel: { flex: 1, fontSize: Typography.fontSizeMD, color: Colors.textPrimary },
  settingsValue: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  settingsArrow: { fontSize: Typography.fontSizeMD, color: Colors.textMuted },
  footerNote: { textAlign: 'center', fontSize: Typography.fontSizeXS, color: Colors.textMuted, lineHeight: 18, padding: Spacing.xl },
});
