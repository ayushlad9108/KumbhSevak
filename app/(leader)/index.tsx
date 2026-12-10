/**
 * KumbhSevak — Group Leader Dashboard
 * Premium UI with cultural imagery and working modals.
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ImageBackground, Platform, Modal, TextInput, Alert, RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthState } from '../../hooks/useAuth';
import {
  createNotification, createAssignment, subscribeToIncidents,
} from '../../lib/firebase/firestore';
import { signOutUser } from '../../lib/firebase/auth';
import { confirmAction } from '../../components/ui/ConfirmDialog';
import { NashikMap } from '../../components/maps/NashikMap';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/Colors';
import { ZONES, SHIFTS, ROLES_IN_ZONE, APP_CONFIG } from '../../constants/Config';
import { DEMO_VOLUNTEERS, DEMO_INCIDENTS } from '../../constants/DemoData';
import { useIsDesktop } from '../../hooks/useScreenSize';
import type { Incident, ShiftId, VolunteerLocation } from '../../types';

const HERO = require('../../assets/images/hero-collage.png');
const GOLDEN = require('../../assets/images/hero-login.png');
const SUNSET = require('../../assets/images/hero-login.png');  // Golden sunrise

const DEMO_LOCS: VolunteerLocation[] = DEMO_VOLUNTEERS.slice(0, 10).map(v => ({
  uid: `demo_${v.name.toLowerCase().replace(/\s/g, '_')}`,
  volunteerName: v.name, lat: v.lat, lng: v.lng,
  zoneId: v.zone, status: v.status === 'on_duty' ? 'active' : 'idle',
  isDemo: true, updatedAt: new Date().toISOString(),
}));

type Modal_ = 'announce' | 'assign' | null;

export default function LeaderDashboard() {
  const router = useRouter();
  const { user, profile } = useAuthState();
  const isDesktop = useIsDesktop();
  const [modal, setModal] = useState<Modal_>(null);
  const [liveIncidents, setLiveIncidents] = useState<Incident[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Announce
  const [announcement, setAnnouncement] = useState('');
  const [sending, setSending] = useState(false);

  // Assign task
  const [taskTitle, setTaskTitle] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskZone, setTaskZone] = useState('ramkund');
  const [taskRole, setTaskRole] = useState('Crowd Management');
  const [taskShift, setTaskShift] = useState<ShiftId>('morning');
  const [assigning, setAssigning] = useState(false);

  const myVols = DEMO_VOLUNTEERS.filter(v => v.group === 'group_ramkund_1');
  const onDuty = myVols.filter(v => v.status === 'on_duty').length;
  const available = myVols.filter(v => v.status === 'available').length;

  useEffect(() => {
    const unsub = subscribeToIncidents(incs => {
      setLiveIncidents(incs.filter(i => i.status === 'Reported' || i.status === 'Escalated'));
    });
    return unsub;
  }, []);

  async function handleSignOut() {
    confirmAction('Sign Out', 'Are you sure?', async () => {
      await signOutUser();
      router.replace('/(auth)/login');
    });
  }

  async function sendAnnouncement() {
    if (!announcement.trim()) return;
    setSending(true);
    try {
      await createNotification({
        recipientUid: user?.uid ?? 'all',
        type: 'announcement',
        title: `📢 ${profile?.fullName ?? 'Group Leader'}`,
        body: announcement.trim(),
        read: false, createdAt: new Date().toISOString(),
      });
      Alert.alert('✅ Sent', `Announcement sent to ${myVols.length} team members.`);
      setAnnouncement(''); setModal(null);
    } catch { Alert.alert('Error', 'Failed to send.'); }
    finally { setSending(false); }
  }

  async function assignTask() {
    if (!taskTitle.trim() || !taskAssignee) {
      Alert.alert('Required', 'Please fill task and select assignee.'); return;
    }
    setAssigning(true);
    try {
      await createAssignment({
        volunteerUid: `demo_${taskAssignee.toLowerCase().replace(/\s/g, '_')}`,
        volunteerName: taskAssignee,
        shiftId: `shift_${Date.now()}`,
        shiftType: taskShift,
        date: new Date().toISOString().split('T')[0],
        zoneId: taskZone, role: taskRole,
        status: 'assigned',
        assignedBy: user?.uid ?? '',
        assignedAt: new Date().toISOString(),
        notes: taskTitle,
      });
      await createNotification({
        recipientUid: `demo_${taskAssignee.toLowerCase().replace(/\s/g, '_')}`,
        type: 'assignment',
        title: `📋 New Task: ${taskRole}`,
        body: `${taskTitle} — ${ZONES.find(z => z.id === taskZone)?.name}, ${taskShift} shift`,
        read: false, createdAt: new Date().toISOString(),
      });
      Alert.alert('✅ Assigned', `Task assigned to ${taskAssignee}.`);
      setTaskTitle(''); setTaskAssignee(''); setModal(null);
    } catch { Alert.alert('Error', 'Failed to assign.'); }
    finally { setAssigning(false); }
  }

  const zone = ZONES.find(z => z.id === (profile?.assignedZone ?? 'ramkund'));
  const demoIncs = [...liveIncidents, ...DEMO_INCIDENTS.filter(i => i.status !== 'Resolved').slice(0, 3).map(d => ({
    ...d, id: d.incidentId, reportedByName: d.reportedBy, reportedByRole: 'volunteer' as const,
    responseNotes: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  } as unknown as Incident))].slice(0, 3);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {/* Top bar */}
      <View style={s.topBar}>
        <View style={s.topLeft}>
          <View style={s.topLogoOuter}>
            <Image source={GOLDEN} style={s.topLogoImg} resizeMode="cover"/>
            <View style={s.topLogoMask}><Text style={s.topLogoText}>कुं</Text></View>
          </View>
          <View>
            <Text style={s.topTitle}>Group Leader Portal</Text>
            <Text style={s.topSub}>Nashik Kumbh Mela 2027</Text>
          </View>
        </View>
        <View style={s.topRight}>
          <Text style={s.topName}>{profile?.fullName ?? 'Leader'}</Text>
          <TouchableOpacity onPress={handleSignOut} style={s.signOutBtn}>
            <Text style={s.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setRefreshing(false)} tintColor={Colors.primary} />}
      >
        {/* Hero Banner */}
        <ImageBackground source={HERO} style={s.hero} resizeMode="cover">
          <View style={s.heroOverlay}>
            <Text style={s.heroTitle}>Team Operations Center</Text>
            <Text style={s.heroSub}>{zone?.name ?? 'Ramkund'} Zone — {profile?.fullName}</Text>
            <View style={s.heroStats}>
              <HeroStat value={myVols.length} label="Total Team" />
              <View style={s.heroStatDiv} />
              <HeroStat value={onDuty} label="On Duty" />
              <View style={s.heroStatDiv} />
              <HeroStat value={available} label="Available" />
              <View style={s.heroStatDiv} />
              <HeroStat value={demoIncs.length} label="Incidents" alert />
            </View>
          </View>
          <View style={s.heroWave} />
        </ImageBackground>

        <View style={s.body}>
          {/* SOS Alert Feed */}
          {demoIncs.length > 0 && (
            <TouchableOpacity style={s.sosPanel} onPress={() => router.push('/(leader)/incidents')} activeOpacity={0.9}>
              <View style={s.sosPanelHeader}>
                <View style={s.sosPulse} />
                <Text style={s.sosPanelTitle}>ACTIVE EMERGENCY ALERTS</Text>
                <View style={s.sosBadge}><Text style={s.sosBadgeText}>{demoIncs.length}</Text></View>
              </View>
              {demoIncs.slice(0, 2).map((inc, i) => (
                <View key={i} style={s.sosRow}>
                  <View style={[s.sosStripe, { backgroundColor: inc.severity === 'critical' ? Colors.emergency : Colors.warning }]} />
                  <View style={s.sosBody}>
                    <Text style={s.sosId}>{inc.incidentId}</Text>
                    <Text style={s.sosDesc} numberOfLines={1}>{inc.description}</Text>
                  </View>
                  <View style={[s.sosSev, { backgroundColor: inc.severity === 'critical' ? Colors.emergency + '25' : Colors.warning + '25' }]}>
                    <Text style={[s.sosSevText, { color: inc.severity === 'critical' ? Colors.emergency : Colors.warning }]}>{inc.severity}</Text>
                  </View>
                </View>
              ))}
              <Text style={s.sosAction}>Manage incidents →</Text>
            </TouchableOpacity>
          )}

          {/* Quick Actions */}
          <View style={s.card}>
            <Text style={s.cardTitle}>Quick Actions</Text>
            <View style={s.qaRow}>
              <QABtn icon="📢" label="Announce" bg="#EDF4FF" iconBg={Colors.info} onPress={() => setModal('announce')} />
              <QABtn icon="📋" label="Assign Task" bg="#FFF4ED" iconBg={Colors.secondary} onPress={() => setModal('assign')} />
              <QABtn icon="⚡" label="Reallocate" bg="#FFF8ED" iconBg={Colors.accent} onPress={() => router.push('/(zonal)/allocation')} />
              <QABtn icon="🗺️" label="Live Map" bg="#EDFFF4" iconBg={Colors.success} onPress={() => router.push('/(leader)/map')} />
              <QABtn icon="🚨" label="Incidents" bg="#FFEDED" iconBg={Colors.emergency} onPress={() => router.push('/(leader)/incidents')} />
              <QABtn icon="📊" label="Analytics" bg="#F3EDFF" iconBg="#7C3AED" onPress={() => router.push('/(zonal)/analytics')} />
            </View>
          </View>

          {/* Map + Team side by side on desktop only */}
          <View style={isDesktop ? s.rowWeb : s.rowMobile}>
            {/* Live Map */}
            <View style={[s.card, isDesktop && s.flex15]}>
              <View style={s.cardHeader}>
                <Text style={s.cardTitle}>📍 Team Map</Text>
                <View style={s.liveChip}><View style={s.liveDot} /><Text style={s.liveText}>Live</Text></View>
                <TouchableOpacity onPress={() => router.push('/(leader)/map')}><Text style={s.viewAll}>Full Map →</Text></TouchableOpacity>
              </View>
              <View style={s.mapWrap}>
                <NashikMap volunteerLocations={DEMO_LOCS} height={240} showControls={false} selectedZone={profile?.assignedZone ?? 'ramkund'} />
              </View>
            </View>

            {/* Team Members */}
            <View style={[s.card, isDesktop && s.flex1]}>
              <View style={s.cardHeader}>
                <Text style={s.cardTitle}>👥 Team Members</Text>
                <TouchableOpacity onPress={() => router.push('/(leader)/team')}><Text style={s.viewAll}>View All →</Text></TouchableOpacity>
              </View>
              {myVols.slice(0, 6).map((v, i) => (
                <View key={i} style={s.memberRow}>
                  <View style={s.memberAvatar}>
                    <Text style={s.memberAvatarText}>{v.name[0]}</Text>
                    <View style={[s.memberDot, v.status === 'on_duty' ? s.dotGreen : s.dotGrey]} />
                  </View>
                  <View style={s.memberInfo}>
                    <Text style={s.memberName} numberOfLines={1}>{v.name}</Text>
                    <Text style={s.memberSkill} numberOfLines={1}>{v.skills[0]}</Text>
                  </View>
                  <View style={s.memberActions}>
                    <StatusBadge status={v.status === 'on_duty' ? 'on_duty' : 'available'} size="sm" />
                    <TouchableOpacity style={s.assignChip} onPress={() => { setTaskAssignee(v.name); setModal('assign'); }}>
                      <Text style={s.assignChipText}>Assign</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Zone Staffing */}
          <ImageBackground source={SUNSET} style={s.zoneCard} resizeMode="cover">
            <View style={s.zoneOverlay}>
              <Text style={s.zoneTitle}>Zone Readiness</Text>
              {ZONES.slice(0, 4).map(z => {
                const pct = Math.round(55 + Math.random() * 40);
                const isLow = pct < 75;
                return (
                  <View key={z.id} style={s.zoneRow}>
                    <Text style={s.zoneName}>{z.name}</Text>
                    <View style={s.zoneBarBg}>
                      <View style={[s.zoneBarFill, { width: `${pct}%` as any, backgroundColor: isLow ? Colors.emergency : Colors.success }]} />
                    </View>
                    <Text style={[s.zonePct, { color: isLow ? '#FF8A80' : '#A5D6A7' }]}>{pct}%</Text>
                  </View>
                );
              })}
            </View>
          </ImageBackground>
        </View>
      </ScrollView>

      {/* ── Announce Modal ── */}
      <Modal visible={modal === 'announce'} transparent animationType="slide">
        <View style={m.overlay}>
          <View style={m.sheet}>
            <View style={m.sheetHeader}>
              <Text style={m.sheetTitle}>📢 Send Announcement</Text>
              <TouchableOpacity onPress={() => setModal(null)}><Text style={m.close}>✕</Text></TouchableOpacity>
            </View>
            <Text style={m.sheetSub}>Will be sent to all {myVols.length} team members</Text>
            <TextInput
              style={m.textArea}
              value={announcement}
              onChangeText={setAnnouncement}
              multiline numberOfLines={4}
              placeholder="Type your announcement..."
              placeholderTextColor={Colors.textMuted}
            />
            <View style={m.btnRow}>
              <TouchableOpacity style={m.cancelBtn} onPress={() => setModal(null)}>
                <Text style={m.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={m.confirmBtn} onPress={sendAnnouncement} disabled={sending}>
                <Text style={m.confirmBtnText}>{sending ? 'Sending...' : `Send to ${myVols.length} members`}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Assign Task Modal ── */}
      <Modal visible={modal === 'assign'} transparent animationType="slide">
        <View style={m.overlay}>
          <ScrollView contentContainerStyle={m.scrollSheet}>
            <View style={m.sheet}>
              <View style={m.sheetHeader}>
                <Text style={m.sheetTitle}>📋 Assign Task</Text>
                <TouchableOpacity onPress={() => setModal(null)}><Text style={m.close}>✕</Text></TouchableOpacity>
              </View>

              <Text style={m.fieldLabel}>Task Description</Text>
              <TextInput style={m.input} value={taskTitle} onChangeText={setTaskTitle} placeholder="e.g. Manage crowd near Ghat steps" placeholderTextColor={Colors.textMuted} />

              <Text style={m.fieldLabel}>Assign To</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {myVols.slice(0, 8).map((v, i) => (
                    <TouchableOpacity key={i} style={[m.chip, taskAssignee === v.name && m.chipActive]} onPress={() => setTaskAssignee(v.name)}>
                      <Text style={[m.chipText, taskAssignee === v.name && m.chipTextActive]}>{v.name.split(' ')[0]}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={m.fieldLabel}>Zone</Text>
              <View style={m.chipRow}>
                {ZONES.slice(0, 3).map(z => (
                  <TouchableOpacity key={z.id} style={[m.chip, taskZone === z.id && m.chipActive]} onPress={() => setTaskZone(z.id)}>
                    <Text style={[m.chipText, taskZone === z.id && m.chipTextActive]}>{z.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={m.fieldLabel}>Role</Text>
              <View style={m.chipRow}>
                {ROLES_IN_ZONE.slice(0, 4).map(r => (
                  <TouchableOpacity key={r} style={[m.chip, taskRole === r && m.chipActive]} onPress={() => setTaskRole(r)}>
                    <Text style={[m.chipText, taskRole === r && m.chipTextActive]}>{r}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={m.fieldLabel}>Shift</Text>
              <View style={m.chipRow}>
                {SHIFTS.map(sh => (
                  <TouchableOpacity key={sh.id} style={[m.chip, taskShift === sh.id && m.chipActive]} onPress={() => setTaskShift(sh.id as ShiftId)}>
                    <Text style={[m.chipText, taskShift === sh.id && m.chipTextActive]}>{sh.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={m.btnRow}>
                <TouchableOpacity style={m.cancelBtn} onPress={() => setModal(null)}>
                  <Text style={m.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={m.confirmBtn} onPress={assignTask} disabled={assigning}>
                  <Text style={m.confirmBtnText}>{assigning ? 'Assigning...' : 'Assign Task'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function HeroStat({ value, label, alert }: { value: number; label: string; alert?: boolean }) {
  return (
    <View style={hs.wrap}>
      <Text style={[hs.value, alert && value > 0 ? hs.alertValue : undefined]}>{value}</Text>
      <Text style={hs.label}>{label}</Text>
    </View>
  );
}
const hs = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 12 },
  value: { fontSize: 22, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  alertValue: { color: '#FF8A80' },
  label: { fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 1 },
});

function QABtn({ icon, label, bg, iconBg, onPress }: { icon: string; label: string; bg: string; iconBg: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={[qab.tile, { backgroundColor: bg }]} onPress={onPress} activeOpacity={0.8}>
      <View style={[qab.circle, { backgroundColor: iconBg }]}><Text style={qab.icon}>{icon}</Text></View>
      <Text style={qab.label}>{label}</Text>
    </TouchableOpacity>
  );
}
const qab = StyleSheet.create({
  tile: { width: '30%', flexGrow: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 12, gap: 8, borderWidth: 1, borderColor: '#EEE' },
  circle: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 18 },
  label: { fontSize: 10, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium, textAlign: 'center' as const },
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5EDE0' },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: Colors.primary, gap: 10 },
  topLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  topLogoOuter: { width: 36, height: 36, borderRadius: 18, overflow: 'hidden', borderWidth: 2, borderColor: Colors.accentLight, flexShrink: 0 },
  topLogoImg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  topLogoMask: { flex: 1, backgroundColor: 'rgba(139,37,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  topLogoText: { fontSize: 13, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  topTitle: { fontSize: 15, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  topSub: { fontSize: 10, color: 'rgba(255,255,255,0.65)' },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  topName: { fontSize: 13, color: 'rgba(255,255,255,0.8)', fontWeight: Typography.fontWeightMedium },
  signOutBtn: { backgroundColor: 'rgba(255,255,255,0.15)', paddingVertical: 5, paddingHorizontal: 12, borderRadius: 8 },
  signOutText: { color: '#FFF', fontSize: 12, fontWeight: Typography.fontWeightMedium },

  hero: { height: 190 },
  heroOverlay: { flex: 1, backgroundColor: 'rgba(50,8,0,0.6)', justifyContent: 'flex-end', padding: 20 },
  heroTitle: { fontSize: 22, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  heroSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginBottom: 12 },
  heroStats: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 4, alignSelf: 'flex-start' as const },
  heroStatDiv: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.2)' },
  heroWave: { height: 20, backgroundColor: '#FDF6EC', borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -20 },

  body: { paddingHorizontal: 16, paddingTop: 8 },

  sosPanel: { backgroundColor: '#1A0505', borderRadius: 14, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: Colors.emergency + '50', gap: 8 },
  sosPanelHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sosPulse: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.emergency },
  sosPanelTitle: { flex: 1, fontSize: 11, fontWeight: Typography.fontWeightBold, color: Colors.emergency, letterSpacing: 1 },
  sosBadge: { backgroundColor: Colors.emergency, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  sosBadgeText: { fontSize: 11, color: '#FFF', fontWeight: Typography.fontWeightBold },
  sosRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(204,26,26,0.08)', borderRadius: 8, overflow: 'hidden', gap: 10 },
  sosStripe: { width: 3, alignSelf: 'stretch' },
  sosBody: { flex: 1, padding: 8, gap: 2 },
  sosId: { fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: Typography.fontWeightMedium },
  sosDesc: { fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  sosSev: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginRight: 8 },
  sosSevText: { fontSize: 10, fontWeight: Typography.fontWeightBold },
  sosAction: { fontSize: 11, color: Colors.emergency, textAlign: 'right' as const },

  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#F0E6D3', ...Shadows.card },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 8 },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  viewAll: { fontSize: 12, color: Colors.primary, fontWeight: Typography.fontWeightMedium },
  liveChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E8F5EE', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 20 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.success },
  liveText: { fontSize: 10, color: Colors.success, fontWeight: Typography.fontWeightBold },
  mapWrap: { borderRadius: 12, overflow: 'hidden' },

  qaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },

  rowWeb: { flexDirection: 'row', gap: 14, marginBottom: 0 },
  rowMobile: { gap: 0 },
  flex1: { flex: 1 },
  flex15: { flex: 1.5 },

  memberRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F5EDE0', gap: 10 },
  memberAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  memberAvatarText: { color: Colors.accentLight, fontSize: 15, fontWeight: Typography.fontWeightBold },
  memberDot: { position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: '#FFF' },
  dotGreen: { backgroundColor: Colors.success },
  dotGrey: { backgroundColor: Colors.textMuted },
  memberInfo: { flex: 1, gap: 1, minWidth: 0 },
  memberName: { fontSize: 14, fontWeight: Typography.fontWeightSemibold, color: Colors.textPrimary, flexShrink: 1 },
  memberSkill: { fontSize: 11, color: Colors.textMuted, flexShrink: 1 },
  memberActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  assignChip: { backgroundColor: '#FEF3E8', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1, borderColor: Colors.border },
  assignChipText: { fontSize: 10, color: Colors.primary, fontWeight: Typography.fontWeightMedium },

  zoneCard: { borderRadius: 16, overflow: 'hidden', marginBottom: 32 },
  zoneOverlay: { backgroundColor: 'rgba(50,8,0,0.72)', padding: 20, gap: 10 },
  zoneTitle: { fontSize: 16, fontWeight: Typography.fontWeightBold, color: '#FFF', marginBottom: 4 },
  zoneRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  zoneName: { width: 90, fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  zoneBarBg: { flex: 1, height: 8, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 4 },
  zoneBarFill: { height: 8, borderRadius: 4 },
  zonePct: { width: 36, fontSize: 12, fontWeight: Typography.fontWeightBold, textAlign: 'right' as const },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  scrollSheet: { justifyContent: 'flex-end', flexGrow: 1 },
  sheet: { backgroundColor: '#FDF6EC', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 12 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  sheetTitle: { flex: 1, fontSize: 18, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  close: { fontSize: 20, color: Colors.textMuted, padding: 4 },
  sheetSub: { fontSize: 13, color: Colors.textMuted, marginBottom: 4 },
  fieldLabel: { fontSize: 13, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary },
  input: { backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#E8D5BC', borderRadius: 10, padding: 12, fontSize: 14, color: Colors.textPrimary },
  textArea: { backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#E8D5BC', borderRadius: 10, padding: 12, fontSize: 14, color: Colors.textPrimary, minHeight: 90, textAlignVertical: 'top' as const },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1.5, borderColor: '#E8D5BC', backgroundColor: '#FFF' },
  chipActive: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  chipText: { fontSize: 13, color: Colors.textMuted },
  chipTextActive: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  btnRow: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end', marginTop: 4 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.border },
  cancelBtnText: { fontSize: 14, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  confirmBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10, backgroundColor: Colors.primary },
  confirmBtnText: { fontSize: 14, color: '#FFF', fontWeight: Typography.fontWeightBold },
});

