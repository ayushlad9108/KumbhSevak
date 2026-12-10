/**
 * KumbhSevak — Zonal Head Command Center
 * Premium dark government-grade command UI with imagery.
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ImageBackground, Platform, RefreshControl, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthState } from '../../hooks/useAuth';
import { getAllUsers, getAllIncidents, subscribeToVolunteerLocations } from '../../lib/firebase/firestore';
import { signOutUser } from '../../lib/firebase/auth';
import { confirmAction } from '../../components/ui/ConfirmDialog';
import { NashikMap } from '../../components/maps/NashikMap';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/Colors';
import { ZONES } from '../../constants/Config';
import { DEMO_VOLUNTEERS, DEMO_INCIDENTS, DEMO_STAFFING } from '../../constants/DemoData';
import { useIsDesktop } from '../../hooks/useScreenSize';
import type { Incident, VolunteerLocation } from '../../types';

const HERO = require('../../assets/images/hero-login.png');  // Golden sunrise over sacred ghats
const SUNSET = require('../../assets/images/hero-sunset.png');

const DEMO_LOCS: VolunteerLocation[] = DEMO_VOLUNTEERS.map(v => ({
  uid: `demo_${v.name.toLowerCase().replace(/\s/g, '_')}`,
  volunteerName: v.name, lat: v.lat, lng: v.lng,
  zoneId: v.zone, status: v.status === 'on_duty' ? 'active' : 'idle',
  isDemo: true, updatedAt: new Date().toISOString(),
}));

export default function ZonalCommandCenter() {
  const router = useRouter();
  const { user, profile } = useAuthState();
  const isDesktop = useIsDesktop();
  const [liveLocations, setLiveLocations] = useState<VolunteerLocation[]>(DEMO_LOCS);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [userCount, setUserCount] = useState({ total: 25, verified: 22 });
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const shortageZones = DEMO_STAFFING.zones
    .filter(s => { const z = ZONES.find(zz => zz.id === s.zoneId); return z && s.assigned < z.capacity * 0.85; })
    .map(s => s.zoneId);

  useEffect(() => {
    const unsub = subscribeToVolunteerLocations(locs => {
      if (locs.length > 0) setLiveLocations([...locs, ...DEMO_LOCS]);
    });
    loadIncidents();
    loadUsers();
    return unsub;
  }, [user]);

  async function loadIncidents() {
    try {
      const all = await getAllIncidents();
      const demoIncs = DEMO_INCIDENTS.map(d => ({
        ...d, id: d.incidentId, reportedByName: d.reportedBy,
        reportedByRole: 'volunteer' as const, responseNotes: [],
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      } as unknown as Incident));
      setIncidents(all.length > 0 ? all : demoIncs);
    } catch {}
    finally { setRefreshing(false); }
  }

  async function loadUsers() {
    try {
      const users = await getAllUsers();
      setUserCount({ total: Math.max(users.length, 25), verified: Math.max(users.filter(u => u.verificationStatus === 'approved').length, 22) });
    } catch {}
  }

  async function handleSignOut() {
    confirmAction('Sign Out', 'Are you sure?', async () => {
      await signOutUser();
      router.replace('/(auth)/login');
    });
  }

  const onDuty = DEMO_VOLUNTEERS.filter(v => v.status === 'on_duty').length;
  const available = DEMO_VOLUNTEERS.filter(v => v.status === 'available').length;
  const openInc = incidents.filter(i => i.status !== 'Resolved' && i.status !== 'Closed').length;

  const demoIncForFeed = DEMO_INCIDENTS.filter(i => i.status !== 'Resolved').slice(0, 3).map(d => ({
    ...d, id: d.incidentId, reportedByName: d.reportedBy,
    reportedByRole: 'volunteer' as const, responseNotes: [],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  } as unknown as Incident));

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {/* Command Top Bar */}
      <View style={s.commandBar}>
        <View style={s.commandBarLeft}>
          <View style={s.commandLogoOuter}>
            <Image source={HERO} style={s.commandLogoImg} resizeMode="cover"/>
            <View style={s.commandLogoMask}><Text style={s.commandLogoText}>कुं</Text></View>
          </View>
          <View>
            <Text style={s.commandBarTitle}>Zonal Command Center</Text>
            <Text style={s.commandBarSub}>Nashik Kumbh Mela 2027</Text>
          </View>
        </View>
        <View style={s.commandBarRight}>
          <View style={s.liveChip}><View style={s.liveDot} /><Text style={s.liveText}>LIVE</Text></View>
          <Text style={s.commandName}>{profile?.fullName ?? 'Zonal Head'}</Text>
          <TouchableOpacity onPress={handleSignOut} style={s.signOutBtn}>
            <Text style={s.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={s.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadIncidents(); }} tintColor={Colors.accentLight} />}
      >
        {/* Hero Banner */}
        <ImageBackground source={HERO} style={s.hero} resizeMode="cover">
          <View style={s.heroOverlay}>
            <Text style={s.heroOm}>ॐ</Text>
            <Text style={s.heroTitle}>नाशिक कुंभमेळा 2027</Text>
            <Text style={s.heroSub}>Zonal Command Overview — {profile?.fullName}</Text>
          </View>
          <View style={s.heroWave} />
        </ImageBackground>

        <View style={s.body}>
          {/* Shortage Alert */}
          {shortageZones.length > 0 && (
            <TouchableOpacity style={s.shortageAlert} onPress={() => router.push('/(zonal)/allocation')} activeOpacity={0.9}>
              <Text style={s.shortageAlertIcon}>⚠️</Text>
              <View style={s.shortageAlertBody}>
                <Text style={s.shortageAlertTitle}>Volunteer Shortage Detected</Text>
                <Text style={s.shortageAlertSub}>{shortageZones.map(id => ZONES.find(z => z.id === id)?.name).join(', ')} — below 85% capacity</Text>
              </View>
              <Text style={s.shortageAlertArrow}>→</Text>
            </TouchableOpacity>
          )}

          {/* KPI Stats Row */}
          <View style={s.kpiRow}>
            <KPICard value={userCount.verified.toLocaleString()} label="Verified Volunteers" icon="👥" color={Colors.primary} />
            <KPICard value={onDuty.toString()} label="Currently Active" icon="✅" color={Colors.success} />
            <KPICard value={shortageZones.length.toString()} label="Shortage Areas" icon="⚠️" color={Colors.warning} alert={shortageZones.length > 0} />
            <KPICard value={openInc.toString()} label="Active Incidents" icon="🚨" color={Colors.emergency} alert={openInc > 0} />
            <KPICard value="94%" label="Attendance" icon="📊" color={Colors.info} />
          </View>

          {/* Map + Zone Readiness */}
          <View style={isDesktop ? s.rowWeb : s.rowMobile}>
            {/* Live GIS Map */}
            <View style={[s.card, s.cardDark, isDesktop ? s.flex2 : undefined]}>
              <View style={s.cardHeader}>
                <Text style={s.cardTitleLight}>🗺️ Live Command Map</Text>
                <View style={s.liveChipSmall}><View style={s.liveDotSmall} /><Text style={s.liveTextSmall}>Live</Text></View>
                <TouchableOpacity onPress={() => router.push('/(zonal)/zones')}><Text style={s.viewAllLight}>Full View →</Text></TouchableOpacity>
              </View>
              {/* Map filters */}
              <View style={s.mapFilters}>
                {ZONES.map(z => (
                  <TouchableOpacity
                    key={z.id}
                    style={[s.zoneFilterChip, selectedZone === z.id && { borderColor: z.color, backgroundColor: z.color + '25' }]}
                    onPress={() => setSelectedZone(selectedZone === z.id ? null : z.id)}
                  >
                    <View style={[s.zoneFilterDot, { backgroundColor: z.color }]} />
                    <Text style={[s.zoneFilterText, selectedZone === z.id && { color: z.color, fontWeight: Typography.fontWeightBold }]}>{z.name.split(' ')[0]}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={s.mapWrap}>
                <NashikMap
                  volunteerLocations={liveLocations}
                  incidents={incidents}
                  shortageZones={shortageZones}
                  selectedZone={selectedZone}
                  onZoneClick={id => setSelectedZone(selectedZone === id ? null : id)}
                  height={360}
                  showControls
                />
              </View>
              {/* Legend row */}
              <View style={s.mapLegend}>
                <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: '#1B5E20' }]} /><Text style={s.legendText}>Active Volunteer</Text></View>
                <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: '#5D4037' }]} /><Text style={s.legendText}>Idle</Text></View>
                <View style={s.legendItem}><View style={[s.legendSquare, { backgroundColor: '#8B0000' }]} /><Text style={s.legendText}>Shortage Zone</Text></View>
                <View style={s.legendItem}><View style={[s.legendSquare, { backgroundColor: Colors.emergency }]} /><Text style={s.legendText}>Incident</Text></View>
              </View>
            </View>

            {/* Right column */}
            <View style={[isDesktop ? s.flex1 : undefined, { gap: 14 }]}>
              {/* Zone Readiness */}
              <View style={[s.card, s.cardDark]}>
                <Text style={s.cardTitleLight}>Zone Readiness</Text>
                {ZONES.map(z => {
                  const st = DEMO_STAFFING.zones.find(ss => ss.zoneId === z.id);
                  const pct = st ? Math.round((st.assigned / st.required) * 100) : 0;
                  const low = pct < 85;
                  return (
                    <TouchableOpacity key={z.id} style={s.zoneReadRow} onPress={() => setSelectedZone(z.id)} activeOpacity={0.8}>
                      <Text style={s.zoneReadName}>{z.name}</Text>
                      <View style={s.zoneReadBarBg}>
                        <View style={[s.zoneReadBarFill, { width: `${pct}%` as any, backgroundColor: low ? Colors.emergency : Colors.success }]} />
                      </View>
                      <Text style={[s.zoneReadPct, { color: low ? '#FF8A80' : '#A5D6A7' }]}>{pct}%</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* SOS / Incident Feed */}
              <TouchableOpacity style={[s.card, s.sosFeed]} onPress={() => router.push('/(zonal)/incidents')} activeOpacity={0.9}>
                <View style={s.sosFeedHeader}>
                  <View style={s.sosPulse} />
                  <Text style={s.sosFeedTitle}>ACTIVE INCIDENTS</Text>
                  <View style={s.sosBadge}><Text style={s.sosBadgeText}>{demoIncForFeed.length}</Text></View>
                </View>
                {demoIncForFeed.slice(0, 3).map((inc, i) => (
                  <View key={i} style={s.incRow}>
                    <View style={[s.incStripe, { backgroundColor: inc.severity === 'critical' ? Colors.emergency : Colors.warning }]} />
                    <View style={s.incBody}>
                      <Text style={s.incId}>{inc.incidentId}</Text>
                      <Text style={s.incDesc} numberOfLines={1}>{inc.description}</Text>
                    </View>
                    <View style={[s.incSev, { backgroundColor: (inc.severity === 'critical' ? Colors.emergency : Colors.warning) + '25' }]}>
                      <Text style={[s.incSevText, { color: inc.severity === 'critical' ? Colors.emergency : Colors.warning }]}>{inc.severity?.toUpperCase()}</Text>
                    </View>
                  </View>
                ))}
                <Text style={s.sosFeedAction}>Manage all →</Text>
              </TouchableOpacity>

              {/* Recent Activity */}
              <View style={[s.card, s.activityCard]}>
                <Text style={s.cardTitleLight}>Recent Activity</Text>
                {[
                  { text: 'Volunteer assigned to Ramkund', time: '2m ago', dot: Colors.success },
                  { text: 'Incident resolved at Panchavati', time: '5m ago', dot: Colors.info },
                  { text: 'Attendance updated: 94%', time: '7m ago', dot: Colors.accent },
                ].map((item, i) => (
                  <View key={i} style={s.activityRow}>
                    <View style={[s.activityDot, { backgroundColor: item.dot }]} />
                    <Text style={s.activityText}>{item.text}</Text>
                    <Text style={s.activityTime}>{item.time}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Operations Grid */}
          <View style={s.opsSection}>
            <Text style={s.opsSectionTitle}>Operations</Text>
            <View style={s.opsGrid}>
              <OpsBtn icon="⚡" label="Allocation Engine" desc="Proximity-based matching" onPress={() => router.push('/(zonal)/allocation')} color="#5C1800" />
              <OpsBtn icon="📊" label="Analytics" desc="Charts & reports" onPress={() => router.push('/(zonal)/analytics')} color="#1A3A30" />
              <OpsBtn icon="🔮" label="What-If Simulation" desc="Scenario planning" onPress={() => router.push('/(zonal)/simulation')} color="#2A1A3A" />
              <OpsBtn icon="🗺️" label="Zone Management" desc="Zone details" onPress={() => router.push('/(zonal)/zones')} color="#1A2A4A" />
              <OpsBtn icon="🚨" label="All Incidents" desc="Incident tracker" onPress={() => router.push('/(zonal)/incidents')} color="#3A0A0A" />
              <OpsBtn icon="🔍" label="Lost & Found" desc="Missing persons" onPress={() => router.push('/(zonal)/lostfound')} color="#0A2A3A" />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function KPICard({ value, label, icon, color, alert }: {
  value: string; label: string; icon: string; color: string; alert?: boolean;
}) {
  return (
    <View style={[kpi.card, alert && kpi.cardAlert, { borderTopColor: color }]}>
      <Text style={kpi.icon}>{icon}</Text>
      <Text style={[kpi.value, { color }]}>{value}</Text>
      <Text style={kpi.label}>{label}</Text>
    </View>
  );
}
const kpi = StyleSheet.create({
  card: { flex: 1, minWidth: 100, backgroundColor: '#FFF', borderRadius: 12, padding: 12, alignItems: 'center', gap: 3, borderTopWidth: 2.5, ...Shadows.card },
  cardAlert: { backgroundColor: '#FFF5F5' },
  icon: { fontSize: 20 },
  value: { fontSize: 22, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  label: { fontSize: 10, color: Colors.textMuted, textAlign: 'center' as const },
});

function OpsBtn({ icon, label, desc, onPress, color }: {
  icon: string; label: string; desc: string; onPress: () => void; color: string;
}) {
  return (
    <TouchableOpacity style={[ob.btn, { backgroundColor: color }]} onPress={onPress} activeOpacity={0.82}>
      <Text style={ob.icon}>{icon}</Text>
      <Text style={ob.label}>{label}</Text>
      <Text style={ob.desc}>{desc}</Text>
    </TouchableOpacity>
  );
}
const ob = StyleSheet.create({
  btn: { width: '30%', flexGrow: 1, padding: 16, borderRadius: 14, gap: 6, minHeight: 100, borderWidth: 1, borderColor: 'rgba(0,0,0,0.08)' },
  icon: { fontSize: 26 },
  label: { fontSize: 13, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  desc: { fontSize: 10, color: 'rgba(255,255,255,0.65)', lineHeight: 14 },
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5EDE0' },
  scroll: { flex: 1, backgroundColor: '#F5EDE0' },

  commandBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, backgroundColor: Colors.primary, borderBottomWidth: 1, borderBottomColor: Colors.primaryDark },
  commandBarLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  commandLogoOuter: { width: 36, height: 36, borderRadius: 18, overflow: 'hidden', borderWidth: 2, borderColor: Colors.accentLight, flexShrink: 0 },
  commandLogoImg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  commandLogoMask: { flex: 1, backgroundColor: 'rgba(139,37,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  commandLogoText: { fontSize: 13, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  commandBarTitle: { fontSize: 15, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  commandBarSub: { fontSize: 10, color: 'rgba(255,255,255,0.65)' },
  commandBarRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  liveChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(45,122,79,0.3)', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 20 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.success },
  liveText: { fontSize: 10, color: Colors.success, fontWeight: Typography.fontWeightBold, letterSpacing: 1 },
  commandName: { fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  signOutBtn: { backgroundColor: 'rgba(255,255,255,0.15)', paddingVertical: 5, paddingHorizontal: 10, borderRadius: 8 },
  signOutText: { color: 'rgba(255,255,255,0.85)', fontSize: 11 },

  hero: { height: 160 },
  heroOverlay: { flex: 1, backgroundColor: 'rgba(50,10,0,0.6)', justifyContent: 'center', alignItems: 'center', gap: 4 },
  heroOm: { fontSize: 28, color: 'rgba(255,210,80,0.5)' },
  heroTitle: { fontSize: 22, fontWeight: Typography.fontWeightBold, color: '#FFF', letterSpacing: 1 },
  heroSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  heroWave: { height: 20, backgroundColor: '#F5EDE0', borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -20 },

  body: { paddingHorizontal: 14, paddingTop: 10, backgroundColor: '#F5EDE0' },

  shortageAlert: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF5F5', borderRadius: 12, padding: 14, marginBottom: 14, borderWidth: 1.5, borderColor: Colors.emergency + '60', gap: 10 },
  shortageAlertIcon: { fontSize: 20 },
  shortageAlertBody: { flex: 1 },
  shortageAlertTitle: { fontSize: 14, fontWeight: Typography.fontWeightBold, color: Colors.emergency },
  shortageAlertSub: { fontSize: 12, color: Colors.textSecondary },
  shortageAlertArrow: { color: Colors.emergency, fontSize: 18, fontWeight: Typography.fontWeightBold },

  kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },

  rowWeb: { flexDirection: 'row', gap: 14, marginBottom: 14 },
  rowMobile: { gap: 14, marginBottom: 14 },
  flex1: { flex: 1 },
  flex2: { flex: 2 },

  card: { borderRadius: 14, padding: 16, marginBottom: Platform.OS === 'web' ? 0 : 14 },
  cardDark: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#F0E6D3', ...Shadows.card },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  cardTitleLight: { flex: 1, fontSize: 15, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  viewAllLight: { fontSize: 12, color: Colors.primary },
  liveChipSmall: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(45,122,79,0.25)', paddingVertical: 2, paddingHorizontal: 7, borderRadius: 20 },
  liveDotSmall: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.success },
  liveTextSmall: { fontSize: 10, color: Colors.success, fontWeight: Typography.fontWeightBold },

  mapFilters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  zoneFilterChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 20, borderWidth: 1, borderColor: '#E8D5BC', backgroundColor: 'rgba(139,37,0,0.05)' },
  zoneFilterDot: { width: 7, height: 7, borderRadius: 4 },
  zoneFilterText: { fontSize: 11, color: Colors.textSecondary },
  mapWrap: { borderRadius: 12, overflow: 'hidden' },
  mapLegend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F0E6D3' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendSquare: { width: 10, height: 10, borderRadius: 2 },
  legendText: { fontSize: 11, color: Colors.textMuted },

  zoneReadRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 10, borderBottomWidth: 1, borderBottomColor: '#F0E6D3' },
  zoneReadName: { width: 90, fontSize: 12, color: Colors.textSecondary },
  zoneReadBarBg: { flex: 1, height: 7, backgroundColor: '#F0E6D3', borderRadius: 4 },
  zoneReadBarFill: { height: 7, borderRadius: 4 },
  zoneReadPct: { width: 36, fontSize: 12, fontWeight: Typography.fontWeightBold, textAlign: 'right' as const, color: Colors.textPrimary },

  sosFeed: { backgroundColor: '#1A0505', borderWidth: 1, borderColor: Colors.emergency + '40', gap: 8 },
  sosFeedHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sosPulse: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.emergency },
  sosFeedTitle: { flex: 1, fontSize: 11, fontWeight: Typography.fontWeightBold, color: Colors.emergency, letterSpacing: 1 },
  sosBadge: { backgroundColor: Colors.emergency, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  sosBadgeText: { fontSize: 11, color: '#FFF', fontWeight: Typography.fontWeightBold },
  incRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(204,26,26,0.06)', borderRadius: 8, overflow: 'hidden', gap: 8 },
  incStripe: { width: 3, alignSelf: 'stretch' },
  incBody: { flex: 1, padding: 8, gap: 2, minWidth: 0 },
  incId: { fontSize: 10, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  incDesc: { fontSize: 12, color: Colors.textSecondary, flexShrink: 1 },
  incSev: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6, marginRight: 8 },
  incSevText: { fontSize: 10, fontWeight: Typography.fontWeightBold },
  sosFeedAction: { fontSize: 11, color: Colors.emergency, textAlign: 'right' as const },

  activityCard: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#F0E6D3', gap: 10 },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  activityDot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  activityText: { flex: 1, fontSize: 12, color: Colors.textSecondary },
  activityTime: { fontSize: 10, color: Colors.textMuted },

  opsSection: { marginTop: 4, marginBottom: 32 },
  opsSectionTitle: { fontSize: 16, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: 12 },
  opsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});






