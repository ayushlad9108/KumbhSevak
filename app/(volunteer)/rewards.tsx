/**
 * KumbhSevak — Rewards, Leaderboard & Certificates
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import QRCode from 'react-qr-code';
import { useAuthState } from '../../hooks/useAuth';
import { getRewardsByVolunteer, getCertificateByVolunteer, getLeaderboard } from '../../lib/firebase/firestore';
import { Card } from '../../components/ui/Card';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { DEMO_LEADERBOARD } from '../../constants/DemoData';
import { CERTIFICATE_ELIGIBILITY } from '../../constants/Config';
import type { RewardRecord, Certificate } from '../../types';

type Tab = 'points' | 'leaderboard' | 'certificate';

export default function RewardsScreen() {
  const { user, profile } = useAuthState();
  const [tab, setTab] = useState<Tab>('points');
  const [rewards, setRewards] = useState<RewardRecord[]>([]);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [leaderboard, setLeaderboard] = useState(DEMO_LEADERBOARD);
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  async function loadData() {
    if (!user) return;
    try {
      const r = await getRewardsByVolunteer(user.uid);
      setRewards(r);
      setTotalPoints(r.reduce((s, x) => s + x.points, 0));
      const cert = await getCertificateByVolunteer(user.uid);
      setCertificate(cert);
    } catch {}
  }

  const rank = DEMO_LEADERBOARD.findIndex(e => e.volunteerId === profile?.volunteerId) + 1;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Rewards & Recognition</Text>
      </View>

      <View style={styles.tabs}>
        {(['points', 'leaderboard', 'certificate'] as Tab[]).map(t => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'points' ? '⭐ Points' : t === 'leaderboard' ? '🏆 Board' : '📜 Certificate'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {tab === 'points' && (
          <View style={styles.content}>
            {/* Points Summary */}
            <View style={styles.pointsSummary}>
              <Text style={styles.pointsValue}>{totalPoints}</Text>
              <Text style={styles.pointsLabel}>Total Points Earned</Text>
              {rank > 0 && <Text style={styles.pointsRank}>#{rank} on Leaderboard</Text>}
            </View>

            {/* Points Breakdown */}
            <Card>
              <Text style={styles.sectionTitle}>How Points Are Earned</Text>
              {[
                { icon: '✅', label: 'Per shift attended', pts: 10 },
                { icon: '📋', label: 'Task completed', pts: 25 },
                { icon: '📚', label: 'Training module completed', pts: 50 },
                { icon: '📝', label: 'Quiz passed', pts: 20 },
                { icon: '🆘', label: 'SOS response', pts: 30 },
              ].map(item => (
                <View key={item.label} style={styles.pointsRow}>
                  <Text style={styles.pointsRowIcon}>{item.icon}</Text>
                  <Text style={styles.pointsRowLabel}>{item.label}</Text>
                  <Text style={styles.pointsRowValue}>+{item.pts}</Text>
                </View>
              ))}
            </Card>

            {/* Recent Activities */}
            <Card>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              {rewards.length === 0 ? (
                <Text style={styles.emptyText}>No points earned yet. Complete shifts and training to earn points.</Text>
              ) : (
                rewards.slice(0, 10).map(r => (
                  <View key={r.id} style={styles.activityRow}>
                    <Text style={styles.activityIcon}>{r.category === 'attendance' ? '✅' : r.category === 'training' ? '📚' : r.category === 'task' ? '📋' : '⭐'}</Text>
                    <Text style={styles.activityReason}>{r.reason}</Text>
                    <Text style={styles.activityPoints}>+{r.points}</Text>
                  </View>
                ))
              )}
            </Card>
          </View>
        )}

        {tab === 'leaderboard' && (
          <View style={styles.content}>
            <View style={styles.demoBadge}>
              <Text style={styles.demoBadgeText}>⚠️ Leaderboard shows demo data for illustration</Text>
            </View>
            {DEMO_LEADERBOARD.map((entry, i) => (
              <View key={entry.rank} style={[styles.leaderRow, i < 3 && styles.leaderRowTop, entry.volunteerId === profile?.volunteerId && styles.leaderRowSelf]}>
                <View style={[styles.leaderRank, i === 0 && styles.rank1, i === 1 && styles.rank2, i === 2 && styles.rank3]}>
                  <Text style={styles.leaderRankText}>{i < 3 ? ['🥇', '🥈', '🥉'][i] : `#${entry.rank}`}</Text>
                </View>
                <View style={styles.leaderInfo}>
                  <Text style={styles.leaderName}>{entry.name} {entry.volunteerId === profile?.volunteerId ? '(You)' : ''}</Text>
                  <Text style={styles.leaderZone}>{entry.zone}</Text>
                </View>
                <View style={styles.leaderPoints}>
                  <Text style={styles.leaderPointsValue}>{entry.points}</Text>
                  <Text style={styles.leaderPointsLabel}>pts</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {tab === 'certificate' && (
          <View style={styles.content}>
            {certificate ? (
              <Card>
                <View style={styles.certHeader}>
                  <Text style={styles.certTitle}>📜 Service Certificate</Text>
                  <Text style={styles.certSubtitle}>Nashik Kumbh Mela 2027</Text>
                </View>
                <View style={styles.certBody}>
                  <Text style={styles.certName}>{certificate.volunteerName}</Text>
                  <Text style={styles.certId}>Volunteer ID: {certificate.volunteerId}</Text>
                  <Text style={styles.certDetails}>Shifts: {certificate.shiftsCompleted} · Training: {certificate.trainingCompleted} modules</Text>
                  <Text style={styles.certPoints}>Points: {certificate.totalPoints}</Text>
                </View>
                <View style={styles.certQr}>
                  <QRCode value={certificate.verificationURL} size={120} />
                  <Text style={styles.certQrLabel}>Certificate ID: {certificate.certificateId}</Text>
                </View>
              </Card>
            ) : (
              <Card>
                <Text style={styles.sectionTitle}>Certificate Eligibility</Text>
                <Text style={styles.certNote}>
                  Complete the following to be eligible for a service certificate:
                </Text>
                <View style={styles.eligibilityList}>
                  <EligibilityItem label={`${CERTIFICATE_ELIGIBILITY.minShifts} shifts completed`} done={false} />
                  <EligibilityItem label={`${CERTIFICATE_ELIGIBILITY.requiredTrainingModules} training modules`} done={false} />
                  <EligibilityItem label="Identity verification approved" done={profile?.verificationStatus === 'approved'} />
                  <EligibilityItem label="Leader authorization" done={false} />
                </View>
                <Text style={styles.certPending}>
                  Your certificate will be issued by your group leader once eligibility conditions are met.
                </Text>
              </Card>
            )}
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function EligibilityItem({ label, done }: { label: string; done: boolean }) {
  return (
    <View style={eligStyles.row}>
      <Text style={done ? eligStyles.checkDone : eligStyles.checkPending}>{done ? '✅' : '⬜'}</Text>
      <Text style={[eligStyles.label, done && eligStyles.labelDone]}>{label}</Text>
    </View>
  );
}

const eligStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, gap: Spacing.md },
  checkDone: { fontSize: 18 },
  checkPending: { fontSize: 18, opacity: 0.4 },
  label: { fontSize: Typography.fontSizeMD, color: Colors.textSecondary },
  labelDone: { color: Colors.success },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  tabs: { flexDirection: 'row', backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tab: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  tabTextActive: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.md },
  pointsSummary: { backgroundColor: Colors.primary, borderRadius: BorderRadius.xl, padding: Spacing['2xl'], alignItems: 'center', gap: Spacing.sm },
  pointsValue: { fontSize: 56, fontWeight: Typography.fontWeightBold, color: Colors.accent },
  pointsLabel: { fontSize: Typography.fontSizeMD, color: Colors.textOnDark, opacity: 0.9 },
  pointsRank: { fontSize: Typography.fontSizeSM, color: Colors.accent, fontWeight: Typography.fontWeightBold },
  sectionTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.md },
  pointsRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: Spacing.md },
  pointsRowIcon: { fontSize: 20, width: 28 },
  pointsRowLabel: { flex: 1, fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  pointsRowValue: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.secondary },
  emptyText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, lineHeight: 20 },
  activityRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: Spacing.md },
  activityIcon: { fontSize: 18, width: 24 },
  activityReason: { flex: 1, fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  activityPoints: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.success },
  demoBadge: { backgroundColor: '#FFF8E1', borderRadius: BorderRadius.md, padding: Spacing.sm, alignItems: 'center' },
  demoBadgeText: { fontSize: Typography.fontSizeXS, color: '#795548' },
  leaderRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, gap: Spacing.md },
  leaderRowTop: { borderColor: Colors.accent },
  leaderRowSelf: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  leaderRank: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  rank1: { backgroundColor: '#FFF8E1' },
  rank2: { backgroundColor: '#F5F5F5' },
  rank3: { backgroundColor: '#FBE9E0' },
  leaderRankText: { fontSize: 18 },
  leaderInfo: { flex: 1 },
  leaderName: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightSemibold, color: Colors.textPrimary },
  leaderZone: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  leaderPoints: { alignItems: 'center' },
  leaderPointsValue: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.secondary },
  leaderPointsLabel: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  certHeader: { alignItems: 'center', marginBottom: Spacing.lg },
  certTitle: { fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold, color: Colors.primary },
  certSubtitle: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  certBody: { alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.xl },
  certName: { fontSize: Typography.fontSize2XL, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  certId: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  certDetails: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  certPoints: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.secondary },
  certQr: { alignItems: 'center', gap: Spacing.md },
  certQrLabel: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  certNote: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, marginBottom: Spacing.md, lineHeight: 20 },
  eligibilityList: { gap: 0 },
  certPending: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, marginTop: Spacing.md, lineHeight: 20, fontStyle: 'italic' },
});
