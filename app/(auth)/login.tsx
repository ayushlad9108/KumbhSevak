/**
 * KumbhSevak — Login Screen
 * Left: full-bleed sunrise image. Right: form with ghat header.
 * Right panel is 420px fixed — no text gets cut.
 */

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, Platform,
  KeyboardAvoidingView, ScrollView, Image, TextInput, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { signIn } from '../../lib/firebase/auth';
import { Colors, Typography, BorderRadius, Shadows } from '../../constants/Colors';
import { DEMO_CREDENTIALS } from '../../constants/DemoData';

const BG = require('../../assets/images/hero-login.png');
const GHAT = require('../../assets/images/hero-ghat.png');

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [focused, setFocused] = useState<'email' | 'password' | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!email.trim()) e.email = 'Email is required';
    if (!password) e.password = 'Password is required';
    setErr(e);
    return !Object.keys(e).length;
  }

  async function handleLogin() {
    if (!validate()) return;
    setLoading(true);
    try {
      await signIn(email.trim().toLowerCase(), password);
    } catch (e: any) {
      const msg = e.code === 'auth/invalid-credential' || e.code === 'auth/user-not-found'
        ? 'Incorrect email or password.' : 'Sign in failed. Please try again.';
      Alert.alert('Sign In Failed', msg);
    } finally { setLoading(false); }
  }

  function quick(role: keyof typeof DEMO_CREDENTIALS) {
    setEmail(DEMO_CREDENTIALS[role].email);
    setPassword(DEMO_CREDENTIALS[role].password);
    setErr({});
  }

  // ── Web ───────────────────────────────────────────────────────────────────
  if (Platform.OS === 'web') {
    return (
      <View style={w.root}>
        {/* LEFT — sunrise image fills entirely */}
        <View style={w.left}>
          <Image source={BG} style={w.leftBg} resizeMode="cover" />
          <View style={w.leftOverlay}>
            <Text style={w.om}>ॐ</Text>
            <View style={w.leftMid}>
              <View style={w.brandCircle}><Text style={w.brandCircleText}>कुं</Text></View>
              <Text style={w.brandDev}>॥ कुंभसेवक ॥</Text>
              <Text style={w.brandEn}>KumbhSevak</Text>
              <Text style={w.brandLine}>Together for a Safe &amp; Spiritual Kumbh</Text>
              <View style={w.brandRule} />
              <Text style={w.brandSeva}>सेवा • सुरक्षा • समर्पण</Text>
            </View>
            <View style={w.badges}>
              <Text style={w.badge}>🛡️ Safe Kumbh</Text>
              <Text style={w.badge}>🏙️ Stronger Nashik</Text>
              <Text style={w.badge}>🇮🇳 United India</Text>
            </View>
          </View>
        </View>

        {/* RIGHT — fixed 420px, never cut */}
        <View style={w.right}>
          {/* Ghat image header */}
          <View style={w.formTop}>
            <Image source={GHAT} style={w.formTopBg} resizeMode="cover" />
            <View style={w.formTopOverlay}>
              <View style={w.formTopLogoRow}>
                <View style={w.formTopCircle}><Text style={w.formTopCircleText}>कुं</Text></View>
                <View>
                  <Text style={w.formTopBrand}>कुंभसेवक</Text>
                  <Text style={w.formTopBrandEn}>KUMBHSEVAK</Text>
                  <Text style={w.formTopSub}>Nashik Kumbh Mela 2027</Text>
                  <Text style={w.formTopDesc}>Volunteer Management &amp; Coordination Platform</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Form */}
          <ScrollView style={w.formScroll} contentContainerStyle={w.formContent} showsVerticalScrollIndicator={false}>
            <Text style={w.title}>Sign In</Text>

            <Text style={w.lbl}>✉  Email Address</Text>
            <TextInput
              style={[w.inp, focused === 'email' && w.inpActive, err.email ? w.inpErr : undefined]}
              value={email} onChangeText={setEmail}
              onFocus={() => setFocused('email')} onBlur={() => setFocused(null)}
              placeholder="your@email.com" placeholderTextColor="#B09880"
              keyboardType="email-address" autoCapitalize="none"
            />
            {err.email ? <Text style={w.errTxt}>{err.email}</Text> : null}

            <Text style={w.lbl}>🔒  Password</Text>
            <View style={[w.inpRow, focused === 'password' && w.inpActive, err.password ? w.inpErr : undefined]}>
              <TextInput
                style={w.inpInner} value={password} onChangeText={setPassword}
                onFocus={() => setFocused('password')} onBlur={() => setFocused(null)}
                secureTextEntry={!showPass} placeholder="Enter your password"
                placeholderTextColor="#B09880"
              />
              <TouchableOpacity onPress={() => setShowPass(v => !v)} style={{ padding: 4 }}>
                <Text style={w.showHide}>{showPass ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>
            {err.password ? <Text style={w.errTxt}>{err.password}</Text> : null}

            <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')} style={w.forgotRow}>
              <Text style={w.forgotTxt}>Forgot password?</Text>
            </TouchableOpacity>

            <TouchableOpacity style={w.btn} onPress={handleLogin} disabled={loading} activeOpacity={0.88}>
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={w.btnTxt}>Sign In</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/(auth)/register')} style={w.regRow}>
              <Text style={w.regTxt}>New volunteer? <Text style={w.regLink}>Register here</Text></Text>
            </TouchableOpacity>

            <View style={w.divRow}>
              <View style={w.divLine} /><Text style={w.divLbl}>Quick Login</Text><View style={w.divLine} />
            </View>

            <View style={w.quickRow}>
              {(['zonal', 'leader1', 'volunteer1'] as const).map(r => (
                <TouchableOpacity key={r} style={w.quickTile} onPress={() => quick(r)} activeOpacity={0.82}>
                  <Text style={w.quickIcon}>{r === 'zonal' ? '🏛️' : r === 'leader1' ? '👥' : '🙏'}</Text>
                  <Text style={w.quickLbl}>{r === 'zonal' ? 'Zonal Head' : r === 'leader1' ? 'Group Leader' : 'Volunteer'}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={w.footer}>KumbhSevak v1.0 · Nashik District Administration</Text>
          </ScrollView>
        </View>
      </View>
    );
  }

  // ── Mobile ────────────────────────────────────────────────────────────────
  return (
    <View style={m.root}>
      <Image source={BG} style={m.bg} resizeMode="cover" />
      <View style={m.overlay}>
        <SafeAreaView style={{ flex: 1 }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={m.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={m.logoSection}>
                <View style={m.logoCircle}><Text style={m.logoTxt}>कुं</Text></View>
                <Text style={m.brandDev}>कुंभसेवक</Text>
                <Text style={m.brandEn}>KumbhSevak</Text>
                <Text style={m.brandSub}>Nashik Kumbh Mela 2027</Text>
              </View>
              <View style={m.card}>
                <Text style={m.cardTitle}>Sign In</Text>
                <Text style={m.lbl}>Email Address</Text>
                <TextInput style={[m.inp, focused === 'email' && m.inpActive]} value={email} onChangeText={setEmail}
                  onFocus={() => setFocused('email')} onBlur={() => setFocused(null)}
                  placeholder="your@email.com" placeholderTextColor="#B09880"
                  keyboardType="email-address" autoCapitalize="none" />
                <Text style={m.lbl}>Password</Text>
                <View style={[m.inpRow, focused === 'password' && m.inpActive]}>
                  <TextInput style={m.inpInner} value={password} onChangeText={setPassword}
                    onFocus={() => setFocused('password')} onBlur={() => setFocused(null)}
                    secureTextEntry={!showPass} placeholder="Enter password" placeholderTextColor="#B09880" />
                  <TouchableOpacity onPress={() => setShowPass(v => !v)}>
                    <Text style={m.showHide}>{showPass ? 'Hide' : 'Show'}</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity style={m.btn} onPress={handleLogin} disabled={loading} activeOpacity={0.88}>
                  {loading ? <ActivityIndicator color="#FFF" /> : <Text style={m.btnTxt}>Sign In</Text>}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push('/(auth)/register')} style={{ marginTop: 12, alignItems: 'center' }}>
                  <Text style={{ color: Colors.textMuted, fontSize: 13 }}>
                    New volunteer? <Text style={{ color: Colors.primary, fontWeight: Typography.fontWeightBold }}>Register</Text>
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={m.quickRow}>
                {(['zonal', 'leader1', 'volunteer1'] as const).map(r => (
                  <TouchableOpacity key={r} style={m.quickTile} onPress={() => quick(r)}>
                    <Text style={m.quickIcon}>{r === 'zonal' ? '🏛️' : r === 'leader1' ? '👥' : '🙏'}</Text>
                    <Text style={m.quickLbl}>{r === 'zonal' ? 'Zonal' : r === 'leader1' ? 'Leader' : 'Volunteer'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </View>
  );
}

const w = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', height: '100vh' as any, overflow: 'hidden' as any, backgroundColor: '#FDF6EC' },

  // Left panel
  left: { flex: 1, position: 'relative' as any, overflow: 'hidden' as any },
  leftBg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  leftOverlay: {
    flex: 1, backgroundColor: 'rgba(80,10,0,0.25)',
    padding: 40, justifyContent: 'space-between', alignItems: 'center',
  },
  om: { fontSize: 26, color: 'rgba(139,37,0,0.75)', letterSpacing: 6, textAlign: 'center' as const, marginTop: 10 },
  leftMid: { alignItems: 'center', gap: 8 },
  brandCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(139,37,0,0.92)',
    borderWidth: 2.5, borderColor: '#FFF',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 6, ...Shadows.md,
  },
  brandCircleText: { fontSize: 30, fontWeight: Typography.fontWeightBold, color: '#FFF' },
  brandDev: { fontSize: 26, fontWeight: Typography.fontWeightBold, color: Colors.primary, letterSpacing: 1,
    textShadowColor: 'rgba(255,255,255,0.8)' as any, textShadowOffset: { width: 0, height: 1 } as any, textShadowRadius: 4 as any,
  },
  brandEn: { fontSize: 12, color: Colors.primaryDark, letterSpacing: 3, textTransform: 'uppercase' as const },
  brandLine: { fontSize: 13, color: Colors.primary, textAlign: 'center' as const, paddingHorizontal: 20, fontWeight: Typography.fontWeightMedium },
  brandRule: { width: 60, height: 1, backgroundColor: Colors.accent, marginVertical: 2 },
  brandSeva: { fontSize: 12, color: Colors.primaryDark, letterSpacing: 2 },
  badges: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' as const, justifyContent: 'center' },
  badge: {
    fontSize: 11, color: Colors.primary,
    backgroundColor: 'rgba(255,255,255,0.75)',
    paddingVertical: 5, paddingHorizontal: 12, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(139,37,0,0.25)',
    fontWeight: Typography.fontWeightMedium,
  },

  // Right panel — fixed width so text never gets cut
  right: { width: 420, flexShrink: 0, backgroundColor: '#FDF6EC', flexDirection: 'column' as const },
  formTop: { height: 170, position: 'relative' as any, flexShrink: 0 },
  formTopBg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  formTopOverlay: { flex: 1, backgroundColor: 'rgba(55,5,0,0.65)', padding: 20, justifyContent: 'flex-end' },
  formTopLogoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  formTopCircle: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 2, borderColor: Colors.accentLight,
    alignItems: 'center', justifyContent: 'center',
  },
  formTopCircleText: { fontSize: 17, fontWeight: Typography.fontWeightBold, color: Colors.accentLight },
  formTopBrand: { fontSize: 18, fontWeight: Typography.fontWeightBold, color: '#FFF', letterSpacing: 0.5 },
  formTopBrandEn: { fontSize: 9, color: 'rgba(255,255,255,0.55)', letterSpacing: 2 },
  formTopSub: { fontSize: 11, color: Colors.accentLight, fontWeight: Typography.fontWeightSemibold },
  formTopDesc: { fontSize: 10, color: 'rgba(255,255,255,0.4)' },

  formScroll: { flex: 1 },
  formContent: { paddingHorizontal: 28, paddingTop: 24, paddingBottom: 28 },
  title: { fontSize: 24, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: 20 },

  lbl: { fontSize: 13, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary, marginBottom: 7 },
  inp: {
    backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#E0D0BC',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: Colors.textPrimary, marginBottom: 16,
    outlineStyle: 'none' as any,
  },
  inpRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#E0D0BC',
    borderRadius: 10, paddingHorizontal: 14, marginBottom: 4,
  },
  inpInner: { flex: 1, paddingVertical: 12, fontSize: 15, color: Colors.textPrimary, outlineStyle: 'none' as any },
  inpActive: { borderColor: Colors.primary },
  inpErr: { borderColor: Colors.error },
  errTxt: { fontSize: 11, color: Colors.error, marginBottom: 10 },
  showHide: { fontSize: 13, color: Colors.primary, fontWeight: Typography.fontWeightMedium },
  forgotRow: { alignSelf: 'flex-end' as const, marginBottom: 18, marginTop: 8 },
  forgotTxt: { fontSize: 13, color: Colors.secondary },
  btn: { backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginBottom: 12, ...Shadows.md },
  btnTxt: { color: '#FFF', fontSize: 15, fontWeight: Typography.fontWeightBold, letterSpacing: 0.5 },
  regRow: { alignItems: 'center', marginBottom: 22 },
  regTxt: { fontSize: 13, color: Colors.textMuted },
  regLink: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  divRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  divLine: { flex: 1, height: 1, backgroundColor: '#E0D0BC' },
  divLbl: { fontSize: 11, color: Colors.textMuted },
  quickRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  quickTile: {
    flex: 1, alignItems: 'center', paddingVertical: 12,
    backgroundColor: '#FFF', borderRadius: 10,
    borderWidth: 1, borderColor: '#E8D8C4', gap: 5,
    ...Shadows.sm,
  },
  quickIcon: { fontSize: 22 },
  quickLbl: { fontSize: 10, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium, textAlign: 'center' as const },
  footer: { textAlign: 'center' as const, fontSize: 10, color: Colors.textMuted },
});

const m = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  bg: { position: 'absolute' as any, top: 0, left: 0, width: '100%' as any, height: '100%' as any },
  overlay: { flex: 1, backgroundColor: 'rgba(139,37,0,0.35)' },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 50 },
  logoSection: { alignItems: 'center', marginBottom: 28, gap: 4 },
  logoCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: Colors.primary, borderWidth: 2.5, borderColor: Colors.accentLight, alignItems: 'center', justifyContent: 'center', marginBottom: 8, ...Shadows.md },
  logoTxt: { fontSize: 26, fontWeight: Typography.fontWeightBold, color: Colors.accentLight },
  brandDev: { fontSize: 28, fontWeight: Typography.fontWeightBold, color: '#FFF', letterSpacing: 2 },
  brandEn: { fontSize: 12, color: 'rgba(255,255,255,0.65)', letterSpacing: 3 },
  brandSub: { fontSize: 11, color: Colors.accentLight },
  card: { backgroundColor: 'rgba(253,246,236,0.97)', borderRadius: 20, padding: 24, marginBottom: 16, ...Shadows.lg },
  cardTitle: { fontSize: 22, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: 18 },
  lbl: { fontSize: 13, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary, marginBottom: 6 },
  inp: { backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#E0D0BC', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: Colors.textPrimary, marginBottom: 14 },
  inpRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#E0D0BC', borderRadius: 10, paddingHorizontal: 14, marginBottom: 8 },
  inpInner: { flex: 1, paddingVertical: 12, fontSize: 15, color: Colors.textPrimary },
  inpActive: { borderColor: Colors.primary },
  showHide: { color: Colors.primary, fontSize: 13, fontWeight: Typography.fontWeightMedium },
  btn: { backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 6, ...Shadows.md },
  btnTxt: { color: '#FFF', fontSize: 16, fontWeight: Typography.fontWeightBold },
  quickRow: { flexDirection: 'row', gap: 10 },
  quickTile: { flex: 1, alignItems: 'center', backgroundColor: 'rgba(253,246,236,0.9)', borderRadius: 12, paddingVertical: 14, gap: 4 },
  quickIcon: { fontSize: 22 },
  quickLbl: { fontSize: 11, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium },
});
