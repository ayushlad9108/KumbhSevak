/**
 * KumbhSevak — Attendance & QR Check-in
 */

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useAuthState } from '../../hooks/useAuth';
import { getAttendanceByVolunteer, recordAttendance, checkDuplicateAttendance, awardPoints } from '../../lib/firebase/firestore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import QRCode from 'react-qr-code';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { POINTS_CONFIG, ZONES } from '../../constants/Config';
import type { AttendanceRecord } from '../../types';
import { format } from 'date-fns';

type Mode = 'my_qr' | 'scan' | 'history';

export default function AttendanceScreen() {
  const { user, profile } = useAuthState();
  const [mode, setMode] = useState<Mode>('my_qr');
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) loadAttendance();
  }, [user]);

  async function loadAttendance() {
    if (!user) return;
    try {
      const records = await getAttendanceByVolunteer(user.uid);
      setAttendance(records);
    } catch {}
  }

  async function handleQRScan(data: string) {
    if (scanned || !user || !profile) return;
    setScanned(true);

    try {
      // QR format: KS_DUTY_{assignmentId}_{date}
      if (!data.startsWith('KS_DUTY_')) {
        Alert.alert('Invalid QR', 'This is not a valid KumbhSevak duty QR code.', [
          { text: 'OK', onPress: () => setScanned(false) },
        ]);
        return;
      }

      const parts = data.split('_');
      const assignmentId = parts[2];
      const date = parts[3];

      const isDuplicate = await checkDuplicateAttendance(user.uid, assignmentId);
      if (isDuplicate) {
        Alert.alert('Already Checked In', 'You have already recorded attendance for this assignment.', [
          { text: 'OK', onPress: () => setScanned(false) },
        ]);
        return;
      }

      await recordAttendance({
        volunteerUid: user.uid,
        assignmentId,
        shiftId: assignmentId,
        date,
        checkInTime: new Date().toISOString(),
        checkInMethod: 'qr',
        createdAt: new Date().toISOString(),
      });

      await awardPoints({
        volunteerUid: user.uid,
        points: POINTS_CONFIG.attendance,
        reason: `Attendance check-in for ${date}`,
        category: 'attendance',
        relatedId: assignmentId,
        createdAt: new Date().toISOString(),
      });

      Alert.alert('✅ Check-in Successful', `Attendance recorded for ${date}.\n+${POINTS_CONFIG.attendance} points awarded!`, [
        { text: 'Done', onPress: () => { setScanning(false); loadAttendance(); } },
      ]);
    } catch {
      Alert.alert('Error', 'Failed to record attendance. Please try again.', [
        { text: 'OK', onPress: () => setScanned(false) },
      ]);
    }
  }

  const qrValue = user ? `KS_VOLUNTEER_${user.uid}_${profile?.volunteerId ?? ''}` : '';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Attendance</Text>
      </View>

      {/* Mode Tabs */}
      <View style={styles.tabs}>
        {(['my_qr', 'scan', 'history'] as Mode[]).map(m => (
          <TouchableOpacity key={m} style={[styles.tab, mode === m && styles.tabActive]} onPress={() => { setMode(m); setScanning(false); setScanned(false); }}>
            <Text style={[styles.tabText, mode === m && styles.tabTextActive]}>
              {m === 'my_qr' ? '🪪 My QR' : m === 'scan' ? '📷 Scan' : '📋 History'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {mode === 'my_qr' && (
          <View style={styles.content}>
            <Card>
              <Text style={styles.qrTitle}>Your Volunteer QR Code</Text>
              <Text style={styles.qrSubtitle}>Show this to your group leader or scan at duty points.</Text>
              <View style={styles.qrContainer}>
                {Platform.OS === 'web' ? (
                  <QRCode value={qrValue || 'KS_PLACEHOLDER'} size={200} />
                ) : (
                  <QRCode value={qrValue || 'KS_PLACEHOLDER'} size={200} />
                )}
              </View>
              {profile?.volunteerId && (
                <Text style={styles.qrId}>ID: {profile.volunteerId}</Text>
              )}
              <Text style={styles.qrName}>{profile?.fullName}</Text>
            </Card>
          </View>
        )}

        {mode === 'scan' && (
          <View style={styles.content}>
            {!permission?.granted ? (
              <Card>
                <Text style={styles.permTitle}>Camera Permission Required</Text>
                <Text style={styles.permSubtitle}>KumbhSevak needs camera access to scan QR codes at duty locations.</Text>
                <Button label="Grant Permission" onPress={requestPermission} fullWidth style={{ marginTop: Spacing.md }} />
              </Card>
            ) : !scanning ? (
              <Card>
                <Text style={styles.scanTitle}>Scan Duty QR Code</Text>
                <Text style={styles.scanSubtitle}>Scan the QR code displayed at your assigned duty location to record attendance.</Text>
                <Button label="Open Camera" onPress={() => { setScanning(true); setScanned(false); }} fullWidth style={{ marginTop: Spacing.lg }} />
              </Card>
            ) : (
              <View style={styles.cameraContainer}>
                <CameraView
                  style={styles.camera}
                  onBarcodeScanned={scanned ? undefined : ({ data }) => handleQRScan(data)}
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                />
                <View style={styles.scanOverlay}>
                  <View style={styles.scanFrame} />
                  <Text style={styles.scanInstruction}>Align QR code within the frame</Text>
                </View>
                <TouchableOpacity style={styles.cancelScanBtn} onPress={() => { setScanning(false); setScanned(false); }}>
                  <Text style={styles.cancelScanText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {mode === 'history' && (
          <View style={styles.content}>
            {attendance.length === 0 ? (
              <EmptyState icon="📋" title="No attendance records" description="Your check-in records will appear here." />
            ) : (
              attendance.map(r => (
                <View key={r.id} style={styles.recordCard}>
                  <View style={styles.recordLeft}>
                    <Text style={styles.recordDate}>{r.date}</Text>
                    <Text style={styles.recordMethod}>{r.checkInMethod === 'qr' ? '📷 QR Scan' : '✍️ Manual'}</Text>
                  </View>
                  <View style={styles.recordRight}>
                    <Text style={styles.recordTime}>In: {String(r.checkInTime).slice(11, 16)}</Text>
                    {r.checkOutTime && <Text style={styles.recordTime}>Out: {String(r.checkOutTime).slice(11, 16)}</Text>}
                    {r.durationHours && <Text style={styles.recordDuration}>{r.durationHours}h</Text>}
                  </View>
                </View>
              ))
            )}
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  tabs: { flexDirection: 'row', backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tab: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  tabTextActive: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.md },
  qrTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, textAlign: 'center' },
  qrSubtitle: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, textAlign: 'center', marginBottom: Spacing.xl },
  qrContainer: { alignItems: 'center', padding: Spacing.xl, backgroundColor: '#FFF', borderRadius: BorderRadius.md, marginBottom: Spacing.md },
  qrId: { textAlign: 'center', fontSize: Typography.fontSizeSM, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  qrName: { textAlign: 'center', fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  permTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  permSubtitle: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, lineHeight: 20 },
  scanTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  scanSubtitle: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, lineHeight: 20 },
  cameraContainer: { height: 400, borderRadius: BorderRadius.lg, overflow: 'hidden', position: 'relative' },
  camera: { flex: 1 },
  scanOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  scanFrame: { width: 220, height: 220, borderWidth: 3, borderColor: '#FFF', borderRadius: 16, opacity: 0.8 },
  scanInstruction: { color: '#FFF', fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: BorderRadius.full },
  cancelScanBtn: { position: 'absolute', bottom: Spacing.xl, left: 0, right: 0, alignItems: 'center' },
  cancelScanText: { color: '#FFF', backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightMedium },
  recordCard: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  recordLeft: { flex: 1, gap: 2 },
  recordDate: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  recordMethod: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  recordRight: { alignItems: 'flex-end', gap: 2 },
  recordTime: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  recordDuration: { fontSize: Typography.fontSizeXS, color: Colors.success, fontWeight: Typography.fontWeightBold },
});
