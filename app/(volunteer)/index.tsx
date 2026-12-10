/**
 * KumbhSevak — Volunteer Dashboard
 * Responsive: sidebar layout on desktop, mobile-first on small screens.
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Image, Platform, RefreshControl, Dimensions,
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
import { useIsDesktop } from '../../hooks/useScreenSize';
import type { Assignment, VolunteerLocation } from '../../types';

const HERO = require('../../assets/images/hero-ghat.png');
const COLLAGE = require('../../assets/images/hero-collage.png');
const SUNRISE = require('../../assets/images/hero-login.png');  // Golden sunrise over sacred ghats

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
  { icon: '👤', label: 'Profile', path: '/(volunteer)/profile' },
];

export default function VolunteerDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile } = useAuthState();
  const isDesktop = useIsDesktop();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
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

  const pageContent = (
    <ScrollView
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />}
      contentContainerStyle={s.pageContent}
    >
      {/* Welcome Card */}
      <View style={s.welcomeCard}>
        <View style={s.welcomeLeft}>
          <Text style={s.welcomeGreeting} numberOfLines={2}>नमस्कार, {firstName}!</Text>
          <Text style={s.welcomeSub} numberOfLines={2}>Let's continue serving the devotees with dedication.</Text>
          <View style={s.welcomeBadges}>
            {verStatus === 'approved' && (
              <View style={[s.chip, { backgroundColor: '#E8F5EE' }]}>
                <Text style={[s.chipTxt, { color: Colors.success }]}>✓ Verified</Text>
              </View>
            )}
            {zone && (
              <View style={[s.chip, { backgroundColor: '#FEF3E8' }]}>
                <Text style={s.chipTxt}>📍 {zone.name}</Text>
              </View>
            )}
            <View style={[s.chip, { backgroundColor: '#FFFBE8' }]}>
              <Text style={s.chipTxt}>⭐ {points} pts</Text>
            </View>
          </View>
        </View>
        <View style={s.welcomeImgWrap}>
          <Image source={COLLAGE} style={s.welcomeImg} resizeMode="cover" />
        </View>
      </View>

      {/* Stats — always single row with flex wrap */}
      <View style={s.statsRow}>
        <StatCard icon="👥" label="Total Volunteers" value="7,000" trend="↑ 12%" up color="#8B2500" />
        <StatCard icon="✅" label="Active Now" value="2,850" trend="↑ 8%" up color={Colors.success} />
        <StatCard icon="⚠️" label="Open Incidents" value="5" trend="↓ 1" up={false} color={Colors.warning} />
        <StatCard icon="📊" label="Shift Coverage" value="94%" trend="↑ 2%" up color={Colors.info} />
      </View>

      {/* Shifts + Map + Quick Actions — stacked on mobile, row on desktop */}
      <View style={isDesktop ? s.midRowDesktop : s.midRowMobile}>
        {/* Upcoming Shifts */}
        <View style={[s.card, isDesktop && s.cardDesktopFlex]}>
          <View style={s.cardHead}>
            <Text style={s.cardTitle}>📅 Upcoming Shifts</Text>
            <TouchableOpacity onPress={() => router.push('/(volunteer)/shifts')}>
              <Text style={s.viewAll}>View All →</Text>
            </TouchableOpacity>
          </View>
          {upcoming.length === 0 ? (
            <View style={s.emptyBox}>
              <Text style={s.emptyTxt}>No shifts yet.</Text>
              <TouchableOpacity style={s.emptyBtn} onPress={() => router.push('/(volunteer)/shifts')}>
                <Text style={s.emptyBtnTxt}>Submit Availability</Text>
              </TouchableOpacity>
            </View>
          ) : upcoming.map((sh, i) => <ShiftRow key={i} shift={sh} />)}
        </View>

        {/* Map */}
        <View style={[s.card, isDesktop && s.cardDesktopFlex15]}>
          <View style={s.cardHead}>
            <Text style={s.cardTitle}>📍 Live Map</Text>
            <View style={s.liveChip}><View style={s.liveDot} /><Text style={s.liveTxt}>Live</Text></View>
            <TouchableOpacity onPress={() => router.push('/(volunteer)/map')}>
              <Text style={s.viewAll}>View Map →</Text>
            </TouchableOpacity>
          </View>
          <View style={s.mapWrap}>
            <NashikMap volunteerLocations={DEMO_LOCS} height={200} showControls={false} selectedZone={profile?.assignedZone ?? 'ramkund'} />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={[s.card, isDesktop && s.cardDesktopFlex]}>
          <Text style={s.cardTitle}>Quick Actions</Text>
          <View style={s.qaGrid}>
            <QA icon="🆘" label="SOS Emergency" bg="#FFEDED" iconBg={Colors.emergency} onPress={() => router.push('/(volunteer)/sos')} />
            <QA icon="📷" label="Check In" bg="#FFF4ED" iconBg={Colors.secondary} onPress={() => router.push('/(volunteer)/attendance')} />
            <QA icon="🎥" label="Training" bg="#EDF4FF" iconBg={Colors.info} onPress={() => router.push('/(volunteer)/training')} />
            <QA icon="🌐" label="Translate" bg="#F3EDFF" iconBg="#7C3AED" onPress={() => router.push('/(volunteer)/sos')} />
            <QA icon="📋" label="Incidents" bg="#FFF8ED" iconBg={Colors.warning} onPress={() => router.push('/(volunteer)/sos')} />
            <QA icon="🏆" label="Leaderboard" bg="#FFFBED" iconBg={Colors.accent} onPress={() => router.push('/(volunteer)/rewards')} />
          </View>
        </View>
      </View>

      {/* Quote Strip */}
      <View style={s.quoteWrap}>
        <Image source={SUNRISE} style={s.quoteBg} resizeMode="cover" />
        <View style={s.quoteOverlay}>
          <Text style={s.quoteText}>"सेवा ही सच्ची भक्ति है"</Text>
          <Text style={s.quoteAttrib}>— नाशिक कुंभमेळा 2027</Text>
        </View>
      </View>
    </ScrollView>
  );

  // ── Desktop: sidebar + topbar ─────────────────────────────────────────────
  if (isDesktop) {
    return (
      <View style={s.desktopRoot}>
        {/* Sidebar */}
        <View style={s.sidebar}>
          <View style={s.sidebarTop}>
            {/* Logo using golden sunrise image */}
            <View style={s.sidebarLogoOuter}>
              <Image source={SUNRISE} style={s.sidebarLogoImg} resizeMode="cover"/>
              <View style={s.sidebarLogoMask}><Text style={s.sidebarLogoTxt}>कुं</Text></View>
            </View>
            <Text style={s.sidebarBrand}>कुंभसेवक</Text>
            <Text style={s.sidebarBrandEn}>KumbhSevak</Text>
            <Text style={s.sidebarSeva}>सेवा • सुरक्षा • समर्पण</Text>
          </View>
          <View style={s.sidebarDivider} />
          <ScrollView showsVerticalScrollIndicator={false}>
            {NAV.map(item => {
              const active = pathname === item.path;
              return (
                <TouchableOpacity key={item.label} style={[s.navItem, active && s.navItemActive]}
                  onPress={() => router.push(item.path as any)} activeOpacity={0.75}>
                  <Text style={s.navIcon}>{item.icon}</Text>
                  <Text style={[s.navLabel, active && s.navLabelActive]}>{item.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View style={s.sidebarImgWrap}>
            <Image source={SUNRISE} style={s.sidebarImg} resizeMode="cover" />
            <View style={s.sidebarImgOverlay}>
              <Text style={s.sidebarImgTxt}>Nashik Kumbh{'\n'}Mela 2027</Text>
            </View>
          </View>
        </View>

        {/* Main */}
        <View style={s.desktopMain}>
          {/* Topbar */}
          <View style={s.topBar}>
            <View style={s.topBarHero}>
              <Image source={HERO} style={s.topBarHeroBg} resizeMode="cover" />
              <View style={s.topBarHeroOverlay}>
                <Text style={s.topBarTitle}>॥ नाशिक कुंभमेळा 2027 ॥</Text>
                <Text style={s.topBarSub}>Together for a Safe &amp; Spiritual Kumbh</Text>
              </View>
            </View>
            <View style={s.topBarActions}>
              <TouchableOpacity style={s.sosChip} onPress={() => router.push('/(volunteer)/sos')}>
                <Text style={s.sosChipTxt}>🆘  SOS</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.notifBtn}><Text>🔔</Text></TouchableOpacity>
              <View style={s.userChip}>
                <View style={s.userAvatar}><Text style={s.userAvatarTxt}>{profile?.fullName?.[0] ?? 'V'}</Text></View>
                <View>
                  <Text style={s.userName} numberOfLines={1}>{profile?.fullName ?? 'Volunteer'}</Text>
                  <Text style={s.userRole}>Volunteer</Text>
                </View>
              </View>
            </View>
          </View>
          {pageContent}
        </View>
      </View>
    );
  }

  // ── Mobile: simple top bar + content ─────────────────────────────────────
  return (
    <SafeAreaView style={s.mobileSafe} edges={['top']}>
      <View style={s.mobileTopBar}>
        <View style={s.mobileTopLeft}>
          <View style={s.mobileTopLogoOuter}>
            <Image source={SUNRISE} style={s.mobileTopLogoImg} resizeMode="cover"/>
            <View style={s.mobileTopLogoMask}><Text style={s.mobileTopLogoTxt}>कुं</Text></View>
          </View>
          <View>
            <Text style={s.mobileTopBrand}>कुंभसेवक</Text>
            <Text style={s.mobileTopSub}>Nashik Kumbh Mela 2027</Text>
          </View>
        </View>
        <TouchableOpacity style={s.mobileSosBtn} onPress={() => router.push('/(volunteer)/sos')}>
          <Text style={s.mobileSosBtnTxt}>🆘  SOS</Text>
        </TouchableOpacity>
      </View>
      {pageContent}
    </SafeAreaView>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, trend, up, color }: {
  icon: string; label: string; value: string; trend: string; up: boolean; color: string;
}) {
  return (
    <View style={[sc.card, { borderTopColor: color }]}>
      <View style={[sc.iconWrap, { backgroundColor: color + '15' }]}><Text style={sc.icon}>{icon}</Text></View>
      <Text style={sc.lbl} numberOfLines={2}>{label}</Text>
      <Text style={[sc.val, { color }]}>{value}</Text>
      <Text style={[sc.trend, up ? sc.up : sc.down]}>{trend}</Text>
    </View>
  );
}
const sc = StyleSheet.create({
  card: { flex: 1, minWidth: 80, backgroundColor: '#FFF', borderRadius: 12, padding: 12, borderTopWidth: 3, gap: 3, ...Shadows.card },
  iconWrap: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  icon: { fontSize: 16 },
  lbl: { fontSize: 10, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  val: { fontSize: 20, fontWeight: Typography.fontWeightBold },
  trend: { fontSize: 10, fontWeight: Typography.fontWeightMedium },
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
      </View>
      <View style={sr.info}>
        <Text style={sr.time} numberOfLines={1}>{sh?.startTime} – {sh?.endTime}</Text>
        <Text style={sr.zone} numberOfLines={1}>📍 {zone?.name ?? shift.zoneId}</Text>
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
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F5EDE0', gap: 10 },
  dateBadge: { width: 42, alignItems: 'center', backgroundColor: '#FEF3E8', borderRadius: 8, paddingVertical: 6 },
  day: { fontSize: 18, fontWeight: Typography.fontWeightBold, color: Colors.primary, lineHeight: 22 },
  mon: { fontSize: 10, color: Colors.textMuted, textTransform: 'uppercase' as const },
  info: { flex: 1, gap: 2, minWidth: 0 },
  time: { fontSize: 13, fontWeight: Typography.fontWeightSemibold, color: Colors.textPrimary },
  zone: { fontSize: 11, color: Colors.textSecondary },
  badge: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 20, flexShrink: 0 },
  badgeA: { backgroundColor: '#FFF3E0' },
  badgeC: { backgroundColor: '#D4EDDA' },
  badgeTxt: { fontSize: 10, fontWeight: Typography.fontWeightSemibold },
  badgeTxtA: { color: Colors.warning },
  badgeTxtC: { color: Colors.success },
});

function QA({ icon, label, bg, iconBg, onPress }: {
  icon: string; label: string; bg: string; iconBg: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={[qa.tile, { backgroundColor: bg }]} onPress={onPress} activeOpacity={0.8}>
      <View style={[qa.circle, { backgroundColor: iconBg }]}><Text style={qa.icon}>{icon}</Text></View>
      <Text style={qa.lbl} numberOfLines={2}>{label}</Text>
    </TouchableOpacity>
  );
}
const qa = StyleSheet.create({
  tile: { width: '30%', flexGrow: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 10, gap: 6, borderWidth: 1, borderColor: '#EEE' },
  circle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 17 },
  lbl: { fontSize: 10, color: Colors.textSecondary, textAlign: 'center' as const, fontWeight: Typography.fontWeightMedium, lineHeight: 13 },
});

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  // Desktop
  desktopRoot: { flex: 1, flexDirection: 'row', height: '100vh' as any, overflow: 'hidden' as any, backgroundColor: '#F5EDE0' },
  sidebar: { width: 190, backgroundColor: Colors.primary, flexShrink: 0, flexDirection: 'column' as const },
  sidebarTop: { alignItems: 'center', paddingTop: 20, paddingBottom: 12, paddingHorizontal: 10, gap: 3 },
  sidebarLogoOuter: { width: 60, height: 60, borderRadius: 30, overflow: 'hidden', borderWidth: 2.5, borderColor: Colors.accentLight, marginBottom: 6 },
  sidebarLogoImg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  sidebarLogoMask: { flex: 1, backgroundColor: 'rgba(139,37,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  sidebarLogoTxt: { fontSize: 22, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  sidebarBrand: { fontSize: 17, fontWeight: Typography.fontWeightBold, color: '#FFF', letterSpacing: 0.5 },
  sidebarBrandEn: { fontSize: 9, color: 'rgba(255,255,255,0.6)', letterSpacing: 2, textTransform: 'uppercase' as const },
  sidebarSeva: { fontSize: 9, color: Colors.accentLight, letterSpacing: 1, marginTop: 1 },
  sidebarDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.15)', marginHorizontal: 14, marginBottom: 6 },
  navItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, gap: 9, marginHorizontal: 6, borderRadius: 8, marginBottom: 1 },
  navItemActive: { backgroundColor: 'rgba(255,255,255,0.18)', borderLeftWidth: 3, borderLeftColor: Colors.accentLight },
  navIcon: { fontSize: 14, width: 20, textAlign: 'center' as const },
  navLabel: { fontSize: 12, color: 'rgba(255,255,255,0.72)', fontWeight: Typography.fontWeightMedium, flex: 1 },
  navLabelActive: { color: '#FFF', fontWeight: Typography.fontWeightBold },
  sidebarImgWrap: { height: 80, position: 'relative' as any, overflow: 'hidden' as any },
  sidebarImg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  sidebarImgOverlay: { flex: 1, backgroundColor: 'rgba(80,10,0,0.6)', padding: 10, justifyContent: 'flex-end' },
  sidebarImgTxt: { fontSize: 10, color: 'rgba(255,255,255,0.65)', lineHeight: 14 },

  desktopMain: { flex: 1, flexDirection: 'column' as const, overflow: 'hidden' as any },
  topBar: { height: 68, flexDirection: 'row', flexShrink: 0, borderBottomWidth: 1, borderBottomColor: '#E8D5BC' },
  topBarHero: { flex: 1, position: 'relative' as any, overflow: 'hidden' as any },
  topBarHeroBg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  topBarHeroOverlay: { flex: 1, backgroundColor: 'rgba(50,5,0,0.45)', justifyContent: 'center', alignItems: 'center' },
  topBarTitle: { fontSize: 15, fontWeight: Typography.fontWeightBold, color: '#FFF', letterSpacing: 0.5 },
  topBarSub: { fontSize: 10, color: 'rgba(255,255,255,0.75)' },
  topBarActions: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, backgroundColor: '#FFF', borderLeftWidth: 1, borderLeftColor: '#F0E6D3' },
  sosChip: { backgroundColor: Colors.emergency, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },
  sosChipTxt: { color: '#FFF', fontSize: 12, fontWeight: Typography.fontWeightBold },
  notifBtn: { padding: 6 },
  userChip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FEF3E8', paddingVertical: 5, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1, borderColor: '#E8D5BC' },
  userAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  userAvatarTxt: { color: '#FFF', fontSize: 12, fontWeight: Typography.fontWeightBold },
  userName: { fontSize: 12, fontWeight: Typography.fontWeightSemibold, color: Colors.textPrimary, maxWidth: 90 },
  userRole: { fontSize: 9, color: Colors.textMuted },

  // Mobile
  mobileSafe: { flex: 1, backgroundColor: '#F5EDE0' },
  mobileTopBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, backgroundColor: Colors.primary, gap: 10 },
  mobileTopLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  mobileTopLogoOuter: { width: 36, height: 36, borderRadius: 18, overflow: 'hidden', borderWidth: 2, borderColor: Colors.accentLight },
  mobileTopLogoImg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  mobileTopLogoMask: { flex: 1, backgroundColor: 'rgba(139,37,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  mobileTopLogoTxt: { fontSize: 13, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  mobileTopBrand: { fontSize: 15, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  mobileTopSub: { fontSize: 10, color: 'rgba(255,255,255,0.65)' },
  mobileSosBtn: { backgroundColor: Colors.emergency, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },
  mobileSosBtnTxt: { color: '#FFF', fontSize: 12, fontWeight: Typography.fontWeightBold },

  // Page content (shared)
  pageContent: { padding: 14, paddingBottom: 80 },

  // Welcome card
  welcomeCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 14, borderWidth: 1, borderColor: '#F0E6D3', overflow: 'hidden', ...Shadows.card },
  welcomeLeft: { flex: 1, gap: 6, minWidth: 0 },
  welcomeGreeting: { fontSize: 20, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  welcomeSub: { fontSize: 12, color: Colors.textMuted },
  welcomeBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  chip: { paddingVertical: 3, paddingHorizontal: 8, borderRadius: 20 },
  chipTxt: { fontSize: 11, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium },
  welcomeImgWrap: { width: 90, height: 75, borderRadius: 10, overflow: 'hidden', marginLeft: 10, flexShrink: 0 },
  welcomeImg: { width: '100%' as any, height: '100%' as any },

  // Stats
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14, flexWrap: 'wrap' },

  // Mid row
  midRowDesktop: { flexDirection: 'row', gap: 14, marginBottom: 14 },
  midRowMobile: { gap: 12, marginBottom: 14 },
  cardDesktopFlex: { flex: 1, minWidth: 220 },
  cardDesktopFlex15: { flex: 1.5, minWidth: 260 },

  // Cards
  card: { backgroundColor: '#FFF', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#F0E6D3', ...Shadows.card, marginBottom: 12 },
  cardHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 6 },
  cardTitle: { flex: 1, fontSize: 14, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  viewAll: { fontSize: 12, color: Colors.primary, fontWeight: Typography.fontWeightMedium },
  liveChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E8F5EE', paddingVertical: 2, paddingHorizontal: 7, borderRadius: 20 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.success },
  liveTxt: { fontSize: 10, color: Colors.success, fontWeight: Typography.fontWeightBold },
  mapWrap: { borderRadius: 10, overflow: 'hidden' },
  qaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emptyBox: { paddingVertical: 20, alignItems: 'center', gap: 8 },
  emptyTxt: { fontSize: 13, color: Colors.textMuted },
  emptyBtn: { backgroundColor: Colors.primary, paddingVertical: 7, paddingHorizontal: 18, borderRadius: 20 },
  emptyBtnTxt: { color: '#FFF', fontSize: 12, fontWeight: Typography.fontWeightSemibold },

  // Quote
  quoteWrap: { borderRadius: 14, overflow: 'hidden', height: 90, position: 'relative' as any, marginBottom: 0 },
  quoteBg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  quoteOverlay: { flex: 1, backgroundColor: 'rgba(70,8,0,0.72)', justifyContent: 'center', alignItems: 'center', gap: 2 },
  quoteText: { fontSize: 18, fontWeight: Typography.fontWeightBold, color: Colors.accentLight, letterSpacing: 0.5 },
  quoteAttrib: { fontSize: 11, color: 'rgba(255,255,255,0.6)' },
});
