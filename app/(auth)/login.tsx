/**
 * KumbhSevak — Login Screen
 * Desktop: split left (golden sunrise full-bleed) + right (form)
 * Mobile: golden sunrise header + form below — no gap, no overlap
 */

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert,
  ScrollView, Image, TextInput, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { signIn } from '../../lib/firebase/auth';
import { Colors, Typography, BorderRadius, Shadows } from '../../constants/Colors';
import { DEMO_CREDENTIALS } from '../../constants/DemoData';
import { useIsDesktop } from '../../hooks/useScreenSize';

// Golden Sunrise Over Sacred River Ghats — used everywhere as logo/hero
const GOLDEN = require('../../assets/images/hero-login.png');
const GHAT   = require('../../assets/images/hero-ghat.png');

export default function LoginScreen() {
  const router   = useRouter();
  const isDesktop = useIsDesktop();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [focused,  setFocused]  = useState<'email'|'password'|null>(null);
  const [err,      setErr]      = useState<Record<string,string>>({});

  function validate() {
    const e: Record<string,string> = {};
    if (!email.trim())  e.email    = 'Email is required';
    if (!password)      e.password = 'Password is required';
    setErr(e);
    return !Object.keys(e).length;
  }

  async function handleLogin() {
    if (!validate()) return;
    setLoading(true);
    try {
      await signIn(email.trim().toLowerCase(), password);
    } catch (ex: any) {
      Alert.alert('Sign In Failed',
        ex.code === 'auth/invalid-credential' || ex.code === 'auth/user-not-found'
          ? 'Incorrect email or password.' : 'Sign in failed. Please try again.');
    } finally { setLoading(false); }
  }

  function quick(role: keyof typeof DEMO_CREDENTIALS) {
    setEmail(DEMO_CREDENTIALS[role].email);
    setPassword(DEMO_CREDENTIALS[role].password);
    setErr({});
  }

  /* ── Form (shared between desktop & mobile) ───────────────── */
  const form = (
    <View style={f.wrap}>
      <Text style={f.title}>Sign In</Text>

      <Text style={f.lbl}>✉  Email Address</Text>
      <TextInput
        style={[f.inp, focused==='email' && f.inpFoc, err.email ? f.inpErr : undefined]}
        value={email} onChangeText={setEmail}
        onFocus={()=>setFocused('email')} onBlur={()=>setFocused(null)}
        placeholder="your@email.com" placeholderTextColor="#B09880"
        keyboardType="email-address" autoCapitalize="none"
      />
      {err.email ? <Text style={f.errTxt}>{err.email}</Text> : null}

      <Text style={f.lbl}>🔒  Password</Text>
      <View style={[f.inpRow, focused==='password' && f.inpFoc, err.password ? f.inpErr : undefined]}>
        <TextInput
          style={f.inpInner}
          value={password} onChangeText={setPassword}
          onFocus={()=>setFocused('password')} onBlur={()=>setFocused(null)}
          secureTextEntry={!showPass}
          placeholder="Enter your password" placeholderTextColor="#B09880"
        />
        <TouchableOpacity onPress={()=>setShowPass(v=>!v)} style={{padding:4}}>
          <Text style={f.showHide}>{showPass?'Hide':'Show'}</Text>
        </TouchableOpacity>
      </View>
      {err.password ? <Text style={f.errTxt}>{err.password}</Text> : null}

      <TouchableOpacity onPress={()=>router.push('/(auth)/forgot-password')} style={f.forgotRow}>
        <Text style={f.forgotTxt}>Forgot password?</Text>
      </TouchableOpacity>

      <TouchableOpacity style={f.btn} onPress={handleLogin} disabled={loading} activeOpacity={0.88}>
        {loading ? <ActivityIndicator color="#FFF"/> : <Text style={f.btnTxt}>Sign In</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={()=>router.push('/(auth)/register')} style={f.regRow}>
        <Text style={f.regTxt}>New volunteer? <Text style={f.regLink}>Register here</Text></Text>
      </TouchableOpacity>

      <View style={f.divRow}>
        <View style={f.divLine}/><Text style={f.divLbl}>Quick Login</Text><View style={f.divLine}/>
      </View>

      <View style={f.quickRow}>
        {(['zonal','leader1','volunteer1'] as const).map(r=>(
          <TouchableOpacity key={r} style={f.quickTile} onPress={()=>quick(r)} activeOpacity={0.82}>
            <Text style={f.quickIcon}>{r==='zonal'?'🏛️':r==='leader1'?'👥':'🙏'}</Text>
            <Text style={f.quickLbl}>{r==='zonal'?'Zonal Head':r==='leader1'?'Group Leader':'Volunteer'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={f.footer}>KumbhSevak v1.0 · Nashik District Administration</Text>
    </View>
  );

  /* ── Desktop layout ─────────────────────────────────────────── */
  if (isDesktop) {
    return (
      <View style={d.root}>
        {/* LEFT — golden sunrise fills entirely, no gap */}
        <View style={d.left}>
          <Image source={GOLDEN} style={d.leftBg} resizeMode="cover"/>
          <View style={d.leftOverlay}>
            <Text style={d.om}>ॐ</Text>
            <View style={d.leftMid}>
              {/* Logo circle with golden sunrise inside */}
              <View style={d.logoOuter}>
                <Image source={GOLDEN} style={d.logoInnerImg} resizeMode="cover"/>
                <View style={d.logoInnerOverlay}>
                  <Text style={d.logoInnerTxt}>कुं</Text>
                </View>
              </View>
              <Text style={d.brandDev}>॥ कुंभसेवक ॥</Text>
              <Text style={d.brandEn}>KumbhSevak</Text>
              <Text style={d.brandLine}>Together for a Safe &amp; Spiritual Kumbh</Text>
              <View style={d.brandRule}/>
              <Text style={d.brandSeva}>सेवा • सुरक्षा • समर्पण</Text>
            </View>
            <View style={d.badges}>
              {['🛡️ Safe Kumbh','🏙️ Stronger Nashik','🇮🇳 United India'].map(b=>(
                <Text key={b} style={d.badge}>{b}</Text>
              ))}
            </View>
          </View>
        </View>

        {/* RIGHT — form panel */}
        <View style={d.right}>
          {/* Ghat image header */}
          <View style={d.formTop}>
            <Image source={GHAT} style={d.formTopBg} resizeMode="cover"/>
            <View style={d.formTopOverlay}>
              <View style={d.formTopRow}>
                <View style={d.formTopLogoCircle}>
                  <Image source={GOLDEN} style={d.formTopLogoImg} resizeMode="cover"/>
                  <View style={d.formTopLogoMask}>
                    <Text style={d.formTopLogoTxt}>कुं</Text>
                  </View>
                </View>
                <View>
                  <Text style={d.formTopBrand}>कुंभसेवक</Text>
                  <Text style={d.formTopBrandEn}>KUMBHSEVAK</Text>
                  <Text style={d.formTopSub}>Nashik Kumbh Mela 2027</Text>
                  <Text style={d.formTopDesc}>Volunteer Management &amp; Coordination Platform</Text>
                </View>
              </View>
            </View>
          </View>
          <ScrollView style={{flex:1}} contentContainerStyle={{flexGrow:1}} showsVerticalScrollIndicator={false}>
            {form}
          </ScrollView>
        </View>
      </View>
    );
  }

  /* ── Mobile layout — NO gap, single column ──────────────────── */
  return (
    <SafeAreaView style={m.safe} edges={['top']}>
      <ScrollView contentContainerStyle={m.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Full-width golden sunrise header */}
        <View style={m.header}>
          <Image source={GOLDEN} style={m.headerBg} resizeMode="cover"/>
          <View style={m.headerOverlay}>
            {/* Logo using golden sunrise as the circle background */}
            <View style={m.logoCircleOuter}>
              <Image source={GOLDEN} style={m.logoCircleImg} resizeMode="cover"/>
              <View style={m.logoCircleMask}><Text style={m.logoCircleTxt}>कुं</Text></View>
            </View>
            <Text style={m.brandDev}>कुंभसेवक</Text>
            <Text style={m.brandEn}>KumbhSevak</Text>
            <Text style={m.brandSub}>Nashik Kumbh Mela 2027</Text>
          </View>
        </View>

        {/* Form — directly below header, no gap */}
        {form}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── Form styles (shared) ──────────────────────────────────────── */
const f = StyleSheet.create({
  wrap:      { backgroundColor: '#FDF6EC', paddingHorizontal: 28, paddingTop: 24, paddingBottom: 32 },
  title:     { fontSize: 24, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: 20 },
  lbl:       { fontSize: 13, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary, marginBottom: 7 },
  inp:       { backgroundColor:'#FFF', borderWidth:1.5, borderColor:'#E0D0BC', borderRadius:10, paddingHorizontal:14, paddingVertical:12, fontSize:15, color:Colors.textPrimary, marginBottom:16 },
  inpRow:    { flexDirection:'row', alignItems:'center', backgroundColor:'#FFF', borderWidth:1.5, borderColor:'#E0D0BC', borderRadius:10, paddingHorizontal:14, marginBottom:4 },
  inpInner:  { flex:1, paddingVertical:12, fontSize:15, color:Colors.textPrimary },
  inpFoc:    { borderColor: Colors.primary },
  inpErr:    { borderColor: Colors.error },
  errTxt:    { fontSize:11, color:Colors.error, marginBottom:10 },
  showHide:  { fontSize:13, color:Colors.primary, fontWeight:Typography.fontWeightMedium },
  forgotRow: { alignSelf:'flex-end' as const, marginBottom:18, marginTop:8 },
  forgotTxt: { fontSize:13, color:Colors.secondary },
  btn:       { backgroundColor:Colors.primary, paddingVertical:14, borderRadius:10, alignItems:'center', marginBottom:12, ...Shadows.md },
  btnTxt:    { color:'#FFF', fontSize:15, fontWeight:Typography.fontWeightBold, letterSpacing:0.5 },
  regRow:    { alignItems:'center', marginBottom:22 },
  regTxt:    { fontSize:13, color:Colors.textMuted },
  regLink:   { color:Colors.primary, fontWeight:Typography.fontWeightBold },
  divRow:    { flexDirection:'row', alignItems:'center', gap:8, marginBottom:12 },
  divLine:   { flex:1, height:1, backgroundColor:'#E0D0BC' },
  divLbl:    { fontSize:11, color:Colors.textMuted },
  quickRow:  { flexDirection:'row', gap:8, marginBottom:20 },
  quickTile: { flex:1, alignItems:'center', paddingVertical:12, backgroundColor:'#FFF', borderRadius:10, borderWidth:1, borderColor:'#E8D8C4', gap:5, ...Shadows.sm },
  quickIcon: { fontSize:22 },
  quickLbl:  { fontSize:10, color:Colors.textSecondary, fontWeight:Typography.fontWeightMedium, textAlign:'center' as const },
  footer:    { textAlign:'center' as const, fontSize:10, color:Colors.textMuted },
});

/* ── Desktop styles ────────────────────────────────────────────── */
const d = StyleSheet.create({
  root:  { flex:1, flexDirection:'row', height:'100vh' as any, overflow:'hidden' as any, backgroundColor:'#FDF6EC' },

  left:  { flex:1, position:'relative' as any, overflow:'hidden' as any },
  leftBg:{ position:'absolute' as any, top:0, left:0, width:'100%' as any, height:'100%' as any },
  leftOverlay: { flex:1, backgroundColor:'rgba(60,8,0,0.38)', padding:40, justifyContent:'space-between', alignItems:'center' },
  om:    { fontSize:24, color:'rgba(139,37,0,0.65)', letterSpacing:6, textAlign:'center' as const, marginTop:10 },
  leftMid: { alignItems:'center', gap:10 },

  // Logo circle with golden sunrise inside
  logoOuter: { width:90, height:90, borderRadius:45, overflow:'hidden', borderWidth:3, borderColor:Colors.accentLight, ...Shadows.md, marginBottom:6 },
  logoInnerImg: { position:'absolute' as any, top:0, left:0, width:'100%' as any, height:'100%' as any },
  logoInnerOverlay: { flex:1, backgroundColor:'rgba(139,37,0,0.55)', alignItems:'center', justifyContent:'center' },
  logoInnerTxt: { fontSize:32, fontWeight:Typography.fontWeightBold, color:'#FFF' },

  brandDev:  { fontSize:26, fontWeight:Typography.fontWeightBold, color:'#FFF', letterSpacing:1 },
  brandEn:   { fontSize:12, color:'rgba(255,255,255,0.65)', letterSpacing:3, textTransform:'uppercase' as const },
  brandLine: { fontSize:13, color:Colors.accentLight, textAlign:'center' as const, paddingHorizontal:20 },
  brandRule: { width:60, height:1, backgroundColor:'rgba(201,162,39,0.4)', marginVertical:2 },
  brandSeva: { fontSize:12, color:'rgba(255,255,255,0.6)', letterSpacing:2 },
  badges:    { flexDirection:'row', gap:8, flexWrap:'wrap' as const, justifyContent:'center' },
  badge:     { fontSize:11, color:'rgba(255,255,255,0.65)', backgroundColor:'rgba(0,0,0,0.25)', paddingVertical:5, paddingHorizontal:12, borderRadius:20, borderWidth:1, borderColor:'rgba(255,255,255,0.15)' },

  right:         { width:420, flexShrink:0, backgroundColor:'#FDF6EC', flexDirection:'column' as const },
  formTop:       { height:170, position:'relative' as any, flexShrink:0, overflow:'hidden' as any },
  formTopBg:     { position:'absolute' as any, top:0, left:0, width:'100%' as any, height:'100%' as any },
  formTopOverlay:{ flex:1, backgroundColor:'rgba(60,8,0,0.62)', padding:20, justifyContent:'flex-end' },
  formTopRow:    { flexDirection:'row', alignItems:'center', gap:12 },

  formTopLogoCircle: { width:48, height:48, borderRadius:24, overflow:'hidden', borderWidth:2, borderColor:Colors.accentLight },
  formTopLogoImg:    { position:'absolute' as any, top:0, left:0, width:'100%' as any, height:'100%' as any },
  formTopLogoMask:   { flex:1, backgroundColor:'rgba(139,37,0,0.5)', alignItems:'center', justifyContent:'center' },
  formTopLogoTxt:    { fontSize:17, fontWeight:Typography.fontWeightBold, color:Colors.accentLight },

  formTopBrand:  { fontSize:18, fontWeight:Typography.fontWeightBold, color:'#FFF', letterSpacing:0.5 },
  formTopBrandEn:{ fontSize:9, color:'rgba(255,255,255,0.55)', letterSpacing:2 },
  formTopSub:    { fontSize:11, color:Colors.accentLight, fontWeight:Typography.fontWeightSemibold },
  formTopDesc:   { fontSize:10, color:'rgba(255,255,255,0.4)' },
});

/* ── Mobile styles ─────────────────────────────────────────────── */
const m = StyleSheet.create({
  safe:    { flex:1, backgroundColor:'#FDF6EC' },
  scroll:  { flexGrow:1 },

  // Header fills screen width, no gaps
  header:  { width:'100%' as any, height:220, position:'relative' as any, overflow:'hidden' as any },
  headerBg:{ position:'absolute' as any, top:0, left:0, width:'100%' as any, height:'100%' as any },
  headerOverlay: { flex:1, backgroundColor:'rgba(60,8,0,0.45)', alignItems:'center', justifyContent:'center', gap:6, paddingTop:16 },

  // Logo circle
  logoCircleOuter: { width:76, height:76, borderRadius:38, overflow:'hidden', borderWidth:2.5, borderColor:Colors.accentLight, marginBottom:4, ...Shadows.md },
  logoCircleImg:   { position:'absolute' as any, top:0, left:0, width:'100%' as any, height:'100%' as any },
  logoCircleMask:  { flex:1, backgroundColor:'rgba(139,37,0,0.5)', alignItems:'center', justifyContent:'center' },
  logoCircleTxt:   { fontSize:28, fontWeight:Typography.fontWeightBold, color:'#FFF' },

  brandDev: { fontSize:28, fontWeight:Typography.fontWeightBold, color:'#FFF', letterSpacing:2 },
  brandEn:  { fontSize:12, color:'rgba(255,255,255,0.65)', letterSpacing:3 },
  brandSub: { fontSize:11, color:Colors.accentLight },
});
