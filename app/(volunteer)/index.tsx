/**
 * KumbhSevak — Volunteer Dashboard
 * Exact reference layout: maroon sidebar + panorama topbar + white cards.
 * Mobile: clean white with cultural imagery.
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Image, Platform, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, usePathname } from 'expo-router';
import { useAuthState } from '../../hooks/useAuth';
import {
  getAssignmentsByVolunteer, getAttendanceByVolunteer,
  getRewardsByVolunteer, getApplicationByUid,
} from '../../lib/firebase/firestore';
import { NashikMap } from '../../components/maps/NashikMap';
import { Colors, Typography, Shadows, BorderRadius } from '../../constants/Colors';
import { ZONES, SHIFTS } from '../../constants/Config';
import { DEMO_VOLUNTEERS } from '../../constants/DemoData';
import type { Assignment, VolunteerLocation } from '../../types';

const HERO = require('../../assets/images/hero-ghat.png');
const COLLAGE = require('../../assets/images/hero-collage.png');
const SUNRISE = require('../../assets/images/hero-sunrise.png');

const DEMO_LOCS: VolunteerLocation[] = DEMO_VOLUNTEERS.slice(0, 12).map(v => ({
  uid: `demo_${v.name.toLowerCase().replace(/\s/g, '_')}`,
  volunteerName: v.name, lat: v.lat, lng: v.lng,
  zoneId: v.zone, status: v.status === 'on_duty' ? 'active' : 'idle',
  isDemo: true, updatedAt: new Date().toISOString(),
}));

const NAV = [
  { icon: '⊞', label: 'Dashboard', path: '/(volunteer)' },
  { icon: '📅', label: 'My Shifts', path: '/(volunteer)/shifts' },
  { icon: '📍', label: 'Live Map', path: '/(volunteer)/map' },
  { icon: '📚', label: 'Training', path: '/(volunteer)/training' },
  { icon: '🏆', label: 'Rewards', path: '/(volunteer)/rewards' },
  { icon: '📜', label: 'Certificates', path: '/(volunteer)/rewards' },
  { icon: '🚨', label: 'Incidents', path: '/(volunteer)/sos' },
  { icon: '🔍', label: 'Lost & Found', path: '/(volunteer)/sos' },
  { icon: '👤', label: 'Profile', path: '/(volunteer)/profile' },
];

export default function VolunteerDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile } = useAuthState();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [attendanceCount, setAttendanceCount] = useState(0);
  const [points, setPoints] = useState(0);
  const [verStatus, setVerStatus] = useState('unverified');
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    if (!user) return;
    try {
      const [assgns, attnd, rewards, app] = await Promise.all([
        getAssignmentsByVolunteer(user.uid),
        getAttendanceByVolunteer(user.uid),
        getRewardsByVolunteer(user.uid),
        getApplicationByUid(user.uid),
      ]);
      setAssignments(assgns);
      setAttendanceCount(attnd.length);
      setPoints(rewards.reduce((s, r) => s + r.points, 0));
      if (app) setVerStatus(app.verificationStatus);
      else if (profile?.verificationStatus) setVerStatus(profile.verificationStatus);
    } catch {}
    finally { setRefreshing(false); }
  }

  useEffect(() => { load(); }, [user]);

  const upcoming = assignments.filter(a => a.status === 'assigned' || a.status === 'confirmed').slice(0, 3);
  const zone = ZONES.find(z => z.id === (profile?.assignedZone ?? 'ramkund'));
  const firstName = profile?.fullName?.split(' ')[0] ?? 'Volunteer';

  const mainContent = (
    <ScrollView
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />}
      style={s.mainScroll}
      contentContainerStyle={s.mainContent}
    >
      {/* ── Panorama Topbar (web only, shown inside content on mobile) ── */}
      {Platform.OS !== 'web' && (
        <View style={s.mobileHeroBar}>
          <Image source={HERO} style={s.mobileHeroBarBg} resizeMode="cover" />
          <View style={s.mobileHeroBarOverlay}>
            <Text style={s.mobileHeroBarTitle}>॥ नाशिक कुंभमेळा 2027 ॥</Text>
            <Text style={s.mobileHeroBarSub}>Together for a Safe &amp; Spiritual Kumbh</Text>
          </View>
        </View>
      )}

      {/* ── Welcome Card ── */}
      <View style={s.welcomeCard}>
        <View style={s.welcomeLeft}>
          <Text style={s.welcomeGreeting}>नमस्कार, {firstName}!</Text>
          <Text style={s.welcomeSub}>Let's continue serving the devotees with dedication.</Text>
          <View style={s.welcomeBadges}>
            {verStatus === 'approved' && (
              <View style={[s.welcomeBadge, { backgroundColor: '#E8F5EE' }]}>
                <Text style={[s.welcomeBadgeIcon, { color: Colors.success }]}>✓</Text>
                <Text style={[s.welcomeBadgeTxt, { color: Colors.success }]}>Verified Volunteer</Text>
              </View>
            )}
            {zone && (
              <View style={[s.welcomeBadge, { backgroundColor: '#FEF3E8' }]}>
                <Text style={s.welcomeBadgeIcon}>📍</Text>
                <Text style={s.welcomeBadgeTxt}>{zone.name} Zone</Text>
              </View>
            )}
            <View style={[s.welcomeBadge, { backgroundColor: '#FFFBE8' }]}>
              <Text style={s.welcomeBadgeIcon}>⭐</Text>
              <Text style={s.welcomeBadgeTxt}>{points} Points</Text>
            </View>
          </View>
        </View>
        <View style={s.welcomeRight}>
          <Image source={COLLAGE} style={s.welcomeImg} resizeMode="cover" />
        </View>
      </View>

      {/* ── Stat Cards ── */}
      <View style={s.statsRow}>
        <StatCard icon="👥" label="Total Volunteers" value="7,000" trend="↑ 12%" trendUp color="#8B2500" />
        <StatCard icon="✅" label="Active Now" value="2,850" trend="↑ 8%" trendUp color={Colors.success} />
        <StatCard icon="⚠️" label="Open Incidents" value="5" trend="↓ 1" trendUp={false} color={Colors.warning} />
        <StatCard icon="📊" label="Shift Coverage" value="94%" trend="↑ 2%" trendUp color={Colors.info} />
      </View>

      {/* ── Mid Row: Shifts + Map + Quick Actions ── */}
      <View style={Platform.OS === 'web' ? s.midRowWeb : s.midRowMobile}>
        {/* Upcoming Shifts */}
        <View style={[s.card, Platform.OS === 'web' ? s.cardFlex : undefined]}>
          <View style={s.cardHead}>
            <Text style={s.cardTitle}>📅 Your Upcoming Shifts</Text>
            <TouchableOpacity onPress={() => router.push('/(volunteer)/shifts')}>
              <Text style={s.viewAll}>View All →</Text>
            </TouchableOpacity>
          </View>
          {upcoming.length === 0 ? (
            <View style={s.emptyBox}>
              <Text style={s.emptyTxt}>No shifts assigned yet.</Text>
              <TouchableOpacity style={s.emptyBtn} onPress={() => router.push('/(volunteer)/shifts')}>
                <Text style={s.emptyBtnTxt}>Submit Availability</Text>
              </TouchableOpacity>
            </View>
          ) : upcoming.map((sh, i) => <ShiftRow key={i} shift={sh} />)}
        </View>

        {/* Live Map */}
        <View style={[s.card, Platform.OS === 'web' ? s.cardFlex15 : undefined]}>
          <View style={s.cardHead}>
            <Text style={s.cardTitle}>📍 Live Volunteer Map</Text>
            <View style={s.liveChip}><View style={s.liveDot} /><Text style={s.liveTxt}>Live</Text></View>
            <TouchableOpacity onPress={() => router.push('/(volunteer)/map')}>
              <Text style={s.viewAll}>View Map →</Text>
            </TouchableOpacity>
          </View>
          <View style={s.mapWrap}>
            <NashikMap
              volunteerLocations={DEMO_LOCS}
              height={Platform.OS === 'web' ? 240 : 200}
              showControls={false}
              selectedZone={profile?.assignedZone ?? 'ramkund'}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={[s.card, Platform.OS === 'web' ? s.cardFlex : undefined]}>
          <Text style={s.cardTitle}>Quick Actions</Text>
          <View style={s.qaGrid}>
            <QA icon="🆘" label="SOS Emergency" bg="#FFEDED" iconBg={Colors.emergency} onPress={() => router.push('/(volunteer)/sos')} />
            <QA icon="📷" label="Check In (QR)" bg="#FFF4ED" iconBg={Colors.secondary} onPress={() => router.push('/(volunteer)/attendance')} />
            <QA icon="🎥" label="Training Videos" bg="#EDF4FF" iconBg={Colors.info} onPress={() => router.push('/(volunteer)/training')} />
            <QA icon="🌐" label="Translate (भाषा)" bg="#F3EDFF" iconBg="#7C3AED" onPress={() => router.push('/(volunteer)/sos')} />
            <QA icon="📋" label="Report Incident" bg="#FFF8ED" iconBg={Colors.warning} onPress={() => router.push('/(volunteer)/sos')} />
            <QA icon="🏆" label="View Leaderboard" bg="#FFFBED" iconBg={Colors.accent} onPress={() => router.push('/(volunteer)/rewards')} />
          </View>
        </View>
      </View>

      {/* ── Quote Strip ── */}
      <View style={s.quoteWrap}>
        <Image source={SUNRISE} style={s.quoteBg} resizeMode="cover" />
        <View style={s.quoteOverlay}>
          <Text style={s.quoteLine}>❈ ❈ ❈</Text>
          <Text style={s.quoteText}>"सेवा ही सच्ची भक्ति है"</Text>
          <Text style={s.quoteAttrib}>— नाशिक कुंभमेळा 2027</Text>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );

  // ── Web: sidebar + topbar layout ─────────────────────────────────────────
  if (Platform.OS === 'web') {
    return (
      <View style={s.webRoot}>
        {/* Sidebar */}
        <View style={s.sidebar}>
          <View style={s.sidebarTop}>
            <View style={s.sidebarLogo}><Text style={s.sidebarLogoTxt}>कुं</Text></View>
            <Text style={s.sidebarBrand}>कुंभसेवक</Text>
            <Text style={s.sidebarBrandEn}>KumbhSevak</Text>
            <Text style={s.sidebarSeva}>सेवा • सुरक्षा • समर्पण</Text>
          </View>
          <View style={s.sidebarDivider} />
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
            {NAV.map(item => {
              const active = pathname === item.path;
              return (
                <TouchableOpacity
                  key={item.label}
                  style={[s.navItem, active && s.navItemActive]}
                  onPress={() => router.push(item.path as any)}
                  activeOpacity={0.75}
                >
                  <Text style={s.navIcon}>{item.icon}</Text>
                  <Text style={[s.navLabel, active && s.navLabelActive]}>{item.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View style={s.sidebarBottom}>
            <Image source={SUNRISE} style={s.sidebarBottomImg} resizeMode="cover" />
            <View style={s.sidebarBottomOverlay}>
              <Text style={s.sidebarBottomTxt}>Nashik Kumbh Mela{'\n'}2027</Text>
            </View>
          </View>
        </View>

        {/* Main area */}
        <View style={s.webMain}>
          {/* Top bar */}
          <View style={s.topBar}>
            <View style={s.topBarLeft}>
              <Image source={HERO} style={s.topBarBg} resizeMode="cover" />
              <View style={s.topBarOverlay}>
                <Text style={s.topBarTitle}>॥ नाशिक कुंभमेळा 2027 ॥</Text>
                <Text style={s.topBarSub}>Together for a Safe &amp; Spiritual Kumbh</Text>
              </View>
            </View>
            <View style={s.topBarRight}>
              <TouchableOpacity style={s.sosChip} onPress={() => router.push('/(volunteer)/sos')}>
                <Text style={s.sosChipTxt}>🆘  SOS</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.notifBtn}><Text style={s.notifIcon}>🔔</Text></TouchableOpacity>
              <View style={s.userChip}>
                <View style={s.userAvatar}><Text style={s.userAvatarTxt}>{profile?.fullName?.[0] ?? 'V'}</Text></View>
                <View>
                  <Text style={s.userName} numberOfLines={1}>{profile?.fullName ?? 'Volunteer'}</Text>
                  <Text style={s.userRole}>Volunteer ▾</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Page content */}
          {mainContent}
        </View>
      </View>
    );
  }

  // ── Mobile layout ─────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.mobileSafe} edges={['top']}>
      {/* Mobile top bar */}
      <View style={s.mobileTopBar}>
        <View style={s.mobileTopLeft}>
          <View style={s.mobileTopLogo}><Text style={s.mobileTopLogoTxt}>कुं</Text></View>
          <View>
            <Text style={s.mobileTopBrand}>कुंभसेवक</Text>
            <Text style={s.mobileTopSub}>Nashik Kumbh Mela 2027</Text>
          </View>
        </View>
        <TouchableOpacity style={s.mobileSosBtn} onPress={() => router.push('/(volunteer)/sos')}>
          <Text style={s.mobileSosBtnTxt}>🆘  SOS</Text>
        </TouchableOpacity>
      </View>
      {mainContent}
    </SafeAreaView>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, trend, trendUp, color }: {
  icon: string; label: string; value: string; trend: string; trendUp: boolean; color: string;
}) {
  return (
    <View style={[sc.card, { borderTopColor: color }]}>
      <View style={[sc.iconWrap, { backgroundColor: color + '15' }]}>
        <Text style={sc.icon}>{icon}</Text>
      </View>
      <Text style={sc.lbl}>{label}</Text>
      <Text style={[sc.val, { color }]}>{value}</Text>
      <Text style={[sc.trend, trendUp ? sc.up : sc.down]}>{trend}</Text>
    </View>
  );
}
const sc = StyleSheet.create({
  card: { flex: 1, minWidth: 120, backgroundColor: '#FFF', borderRadius: 14, padding: 14, borderTopWidth: 3, gap: 3, ...Shadows.card },
  iconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  icon: { fontSize: 18 },
  lbl: { fontSize: 11, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  val: { fontSize: 22, fontWeight: Typography.fontWeightBold },
  trend: { fontSize: 11, fontWeight: Typography.fontWeightMedium },
  up: { color: Colors.success },
  down: { color: Colors.error },
});

function ShiftRow({ shift }: { shift: Assignment }) {
  const zone = ZONES.find(z => z.id === shift.zoneId);
  const sh = SHIFTS.find(x => x.id === shift.shiftType);
  const d = new Date(shift.date);
  return (
    <View style={sr.row}>
      <View style={sr.dateBadge}>
        <Text style={sr.day}>{d.getDate()}</Text>
        <Text style={sr.mon}>{d.toLocaleString('default', { month: 'short' })}</Text>
        <Text style={sr.dow}>{d.toLocaleString('default', { weekday: 'short' })}</Text>
      </View>
      <View style={sr.info}>
        <Text style={sr.time}>{sh?.startTime} – {sh?.endTime}</Text>
        <Text style={sr.zone}>📍 {zone?.name ?? shift.zoneId}, Nashik</Text>
      </View>
      <View style={[sr.badge, shift.status === 'confirmed' ? sr.badgeC : sr.badgeA]}>
        <Text style={[sr.badgeTxt, shift.status === 'confirmed' ? sr.badgeTxtC : sr.badgeTxtA]}>
          {shift.status === 'confirmed' ? 'Confirmed' : 'Assigned'}
        </Text>
      </View>
    </View>
  );
}
const sr = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F5EDE0', gap: 12 },
  dateBadge: { width: 46, alignItems: 'center', backgroundColor: '#FEF3E8', borderRadius: 8, paddingVertical: 6 },
  day: { fontSize: 20, fontWeight: Typography.fontWeightBold, color: Colors.primary, lineHeight: 24 },
  mon: { fontSize: 10, color: Colors.textMuted, textTransform: 'uppercase' as const },
  dow: { fontSize: 10, color: Colors.textMuted },
  info: { flex: 1, gap: 2 },
  time: { fontSize: 14, fontWeight: Typography.fontWeightSemibold, color: Colors.textPrimary },
  zone: { fontSize: 12, color: Colors.textSecondary },
  badge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 20 },
  badgeA: { backgroundColor: '#FFF3E0' },
  badgeC: { backgroundColor: '#D4EDDA' },
  badgeTxt: { fontSize: 11, fontWeight: Typography.fontWeightSemibold },
  badgeTxtA: { color: Colors.warning },
  badgeTxtC: { color: Colors.success },
});

function QA({ icon, label, bg, iconBg, onPress }: {
  icon: string; label: string; bg: string; iconBg: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={[qa.tile, { backgroundColor: bg }]} onPress={onPress} activeOpacity={0.8}>
      <View style={[qa.circle, { backgroundColor: iconBg }]}><Text style={qa.icon}>{icon}</Text></View>
      <Text style={qa.lbl}>{label}</Text>
    </TouchableOpacity>
  );
}
const qa = StyleSheet.create({
  tile: { width: '30%', flexGrow: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 12, gap: 8, borderWidth: 1, borderColor: '#EEE' },
  circle: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 18 },
  lbl: { fontSize: 10, color: Colors.textSecondary, textAlign: 'center' as const, fontWeight: Typography.fontWeightMedium, lineHeight: 14 },
});

// ── Main Styles ───────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  // Web root
  webRoot: { flex: 1, flexDirection: 'row', height: '100vh' as any, overflow: 'hidden' as any, backgroundColor: '#F5EDE0' },

  // ── Sidebar ──
  sidebar: { width: 190, backgroundColor: Colors.primary, flexShrink: 0, flexDirection: 'column' as const },
  sidebarTop: { alignItems: 'center', paddingTop: 24, paddingBottom: 16, paddingHorizontal: 12, gap: 4 },
  sidebarLogo: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 2, borderColor: Colors.accentLight,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 6,
  },
  sidebarLogoTxt: { fontSize: 22, fontWeight: Typography.fontWeightBold, color: Colors.accentLight },
  sidebarBrand: { fontSize: 18, fontWeight: Typography.fontWeightBold, color: '#FFF', letterSpacing: 0.5 },
  sidebarBrandEn: { fontSize: 10, color: 'rgba(255,255,255,0.6)', letterSpacing: 2, textTransform: 'uppercase' as const },
  sidebarSeva: { fontSize: 9, color: Colors.accentLight, letterSpacing: 1, marginTop: 2 },
  sidebarDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.15)', marginHorizontal: 16, marginBottom: 8 },
  navItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 11, paddingHorizontal: 16,
    gap: 10, marginHorizontal: 8, borderRadius: 10, marginBottom: 1,
  },
  navItemActive: { backgroundColor: 'rgba(255,255,255,0.18)', borderLeftWidth: 3, borderLeftColor: Colors.accentLight },
  navIcon: { fontSize: 15, width: 20, textAlign: 'center' as const },
  navLabel: { fontSize: 13, color: 'rgba(255,255,255,0.72)', fontWeight: Typography.fontWeightMedium },
  navLabelActive: { color: '#FFF', fontWeight: Typography.fontWeightBold },
  sidebarBottom: { height: 90, position: 'relative' as any, overflow: 'hidden' as any },
  sidebarBottomImg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  sidebarBottomOverlay: { flex: 1, backgroundColor: 'rgba(80,10,0,0.6)', padding: 12, justifyContent: 'flex-end' },
  sidebarBottomTxt: { fontSize: 10, color: 'rgba(255,255,255,0.65)', lineHeight: 15 },

  // ── Web Main ──
  webMain: { flex: 1, flexDirection: 'column' as const, overflow: 'hidden' as any },

  // ── Top Bar (web) ──
  topBar: { height: 72, flexDirection: 'row', flexShrink: 0, borderBottomWidth: 1, borderBottomColor: '#E8D5BC', ...Shadows.sm },
  topBarLeft: { flex: 1, position: 'relative' as any, overflow: 'hidden' as any },
  topBarBg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  topBarOverlay: { flex: 1, backgroundColor: 'rgba(50,5,0,0.45)', justifyContent: 'center', alignItems: 'center' },
  topBarTitle: { fontSize: 16, fontWeight: Typography.fontWeightBold, color: '#FFF', letterSpacing: 0.5 },
  topBarSub: { fontSize: 11, color: 'rgba(255,255,255,0.75)' },
  topBarRight: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, backgroundColor: '#FFF', borderLeftWidth: 1, borderLeftColor: '#F0E6D3' },
  sosChip: { backgroundColor: Colors.emergency, paddingVertical: 7, paddingHorizontal: 14, borderRadius: 8 },
  sosChipTxt: { color: '#FFF', fontSize: 13, fontWeight: Typography.fontWeightBold },
  notifBtn: { padding: 6 },
  notifIcon: { fontSize: 20 },
  userChip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FEF3E8', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1, borderColor: '#E8D5BC' },
  userAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  userAvatarTxt: { color: '#FFF', fontSize: 13, fontWeight: Typography.fontWeightBold },
  userName: { fontSize: 13, fontWeight: Typography.fontWeightSemibold, color: Colors.textPrimary, maxWidth: 100 },
  userRole: { fontSize: 10, color: Colors.textMuted },

  // ── Scroll areas ──
  mainScroll: { flex: 1, backgroundColor: '#F5EDE0' },
  mainContent: { padding: 20, paddingBottom: 48 },

  // ── Mobile ──
  mobileSafe: { flex: 1, backgroundColor: '#F5EDE0' },
  mobileHeroBar: { height: 110, borderRadius: 16, overflow: 'hidden', marginBottom: 16, position: 'relative' as any },
  mobileHeroBarBg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  mobileHeroBarOverlay: { flex: 1, backgroundColor: 'rgba(50,5,0,0.5)', justifyContent: 'center', alignItems: 'center', gap: 4 },
  mobileHeroBarTitle: { fontSize: 16, fontWeight: Typography.fontWeightBold, color: '#FFF', letterSpacing: 1 },
  mobileHeroBarSub: { fontSize: 11, color: 'rgba(255,255,255,0.75)' },
  mobileTopBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: Colors.primary, gap: 10 },
  mobileTopLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  mobileTopLogo: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 1.5, borderColor: Colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  mobileTopLogoTxt: { fontSize: 13, fontWeight: Typography.fontWeightBold, color: Colors.accentLight },
  mobileTopBrand: { fontSize: 15, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  mobileTopSub: { fontSize: 10, color: 'rgba(255,255,255,0.65)' },
  mobileSosBtn: { backgroundColor: Colors.emergency, paddingVertical: 7, paddingHorizontal: 12, borderRadius: 8 },
  mobileSosBtnTxt: { color: '#FFF', fontSize: 12, fontWeight: Typography.fontWeightBold },

  // ── Welcome card ──
  welcomeCard: {
    backgroundColor: '#FFF', borderRadius: 16, padding: 20,
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 16, borderWidth: 1, borderColor: '#F0E6D3',
    overflow: 'hidden', ...Shadows.card,
  },
  welcomeLeft: { flex: 1, gap: 6 },
  welcomeGreeting: { fontSize: 22, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  welcomeSub: { fontSize: 13, color: Colors.textMuted },
  welcomeBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  welcomeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 20 },
  welcomeBadgeIcon: { fontSize: 12 },
  welcomeBadgeTxt: { fontSize: 11, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium },
  welcomeRight: { width: 110, height: 90, borderRadius: 12, overflow: 'hidden', marginLeft: 12 },
  welcomeImg: { width: '100%' as any, height: '100%' as any },

  // ── Stats row ──
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16, flexWrap: 'wrap' },

  // ── Mid row ──
  midRowWeb: { flexDirection: 'row', gap: 16, marginBottom: 16 },
  midRowMobile: { gap: 12, marginBottom: 16 },

  // ── Cards ──
  card: {
    backgroundColor: '#FFF', borderRadius: 16, padding: 18,
    borderWidth: 1, borderColor: '#F0E6D3', ...Shadows.card,
  },
  cardFlex: { flex: 1, minWidth: 220 },
  cardFlex15: { flex: 1.5, minWidth: 260 },
  cardHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 8 },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  viewAll: { fontSize: 12, color: Colors.primary, fontWeight: Typography.fontWeightMedium },
  liveChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E8F5EE', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 20 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.success },
  liveTxt: { fontSize: 10, color: Colors.success, fontWeight: Typography.fontWeightBold },
  mapWrap: { borderRadius: 12, overflow: 'hidden' },
  qaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  emptyBox: { paddingVertical: 24, alignItems: 'center', gap: 10 },
  emptyTxt: { fontSize: 13, color: Colors.textMuted },
  emptyBtn: { backgroundColor: Colors.primary, paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20 },
  emptyBtnTxt: { color: '#FFF', fontSize: 13, fontWeight: Typography.fontWeightSemibold },

  // ── Quote strip ──
  quoteWrap: { borderRadius: 16, overflow: 'hidden', marginBottom: 0, position: 'relative' as any, height: 100 },
  quoteBg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  quoteOverlay: { flex: 1, backgroundColor: 'rgba(70,8,0,0.72)', justifyContent: 'center', alignItems: 'center', gap: 2 },
  quoteLine: { fontSize: 12, color: 'rgba(255,210,70,0.5)', letterSpacing: 4 },
  quoteText: { fontSize: 20, fontWeight: Typography.fontWeightBold, color: Colors.accentLight, letterSpacing: 1 },
  quoteAttrib: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
});
