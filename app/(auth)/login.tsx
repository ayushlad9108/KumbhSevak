/**
 * KumbhSevak — Login Screen
 * Cultural, premium design. Mobile-first.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  KeyboardAvoidingView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { signIn } from '../../lib/firebase/auth';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { APP_CONFIG } from '../../constants/Config';
import { DEMO_CREDENTIALS } from '../../constants/DemoData';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  function validate(): boolean {
    const e: typeof errors = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleLogin() {
    if (!validate()) return;
    setLoading(true);
    try {
      await signIn(email.trim().toLowerCase(), password);
      // Navigation handled by AuthGuard in root layout
    } catch (err: any) {
      const msg = err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found'
        ? 'Incorrect email or password. Please try again.'
        : err.code === 'auth/too-many-requests'
        ? 'Too many sign-in attempts. Please try again later.'
        : 'Sign in failed. Check your connection and try again.';
      Alert.alert('Sign In Failed', msg);
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(role: keyof typeof DEMO_CREDENTIALS) {
    const cred = DEMO_CREDENTIALS[role];
    setEmail(cred.email);
    setPassword(cred.password);
    setErrors({});
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoDevanagari}>कुं</Text>
            </View>
            <Text style={styles.appName}>{APP_CONFIG.appNameDevanagari}</Text>
            <Text style={styles.appNameEn}>{APP_CONFIG.appName}</Text>
            <Text style={styles.eventName}>{APP_CONFIG.eventName}</Text>
            <Text style={styles.tagline}>Volunteer Management & Coordination Platform</Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign In</Text>
            <Text style={styles.cardSubtitle}>
              {APP_CONFIG.organization}
            </Text>

            <View style={styles.form}>
              <Input
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholder="your.email@example.com"
                error={errors.email}
                required
              />
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="Enter your password"
                error={errors.password}
                required
                rightIcon={
                  <Text style={styles.showHide}>{showPassword ? 'Hide' : 'Show'}</Text>
                }
                onRightIconPress={() => setShowPassword(v => !v)}
              />

              <TouchableOpacity
                onPress={() => router.push('/(auth)/forgot-password')}
                style={styles.forgotLink}
              >
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>

              <Button
                label="Sign In"
                onPress={handleLogin}
                loading={loading}
                fullWidth
                size="lg"
              />
            </View>

            <TouchableOpacity onPress={() => router.push('/(auth)/register')} style={styles.registerLink}>
              <Text style={styles.registerText}>
                New volunteer? <Text style={styles.registerHighlight}>Register here</Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* Demo Quick Login */}
          <View style={styles.demoSection}>
            <View style={styles.demoHeader}>
              <View style={styles.demoDivider} />
              <Text style={styles.demoLabel}>⚠️ DEMO ACCOUNTS</Text>
              <View style={styles.demoDivider} />
            </View>
            <Text style={styles.demoSubtext}>Simulated data only — not production credentials</Text>
            <View style={styles.demoButtons}>
              <TouchableOpacity style={[styles.demoBtn, styles.demoBtnZonal]} onPress={() => fillDemo('zonal')}>
                <Text style={styles.demoBtnIcon}>🏛️</Text>
                <Text style={styles.demoBtnText}>Zonal Head</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.demoBtn, styles.demoBtnLeader]} onPress={() => fillDemo('leader1')}>
                <Text style={styles.demoBtnIcon}>👥</Text>
                <Text style={styles.demoBtnText}>Group Leader</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.demoBtn, styles.demoBtnVolunteer]} onPress={() => fillDemo('volunteer1')}>
                <Text style={styles.demoBtnIcon}>🙏</Text>
                <Text style={styles.demoBtnText}>Volunteer</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            {APP_CONFIG.appName} v1.0 • Prototype • Not for official use
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: Spacing.xl, paddingTop: Spacing['3xl'] },

  header: { alignItems: 'center', marginBottom: Spacing['3xl'] },
  logoContainer: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  logoDevanagari: {
    fontSize: 36,
    fontWeight: Typography.fontWeightBold,
    color: Colors.accent,
  },
  appName: {
    fontSize: Typography.fontSize3XL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  appNameEn: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightMedium,
    color: Colors.textSecondary,
    letterSpacing: 2,
    marginTop: 2,
  },
  eventName: {
    fontSize: Typography.fontSizeSM,
    color: Colors.secondary,
    fontWeight: Typography.fontWeightSemibold,
    marginTop: Spacing.xs,
  },
  tagline: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    marginTop: 4,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing['2xl'],
    shadowColor: '#1C1008',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
    marginBottom: Spacing['2xl'],
  },
  cardTitle: {
    fontSize: Typography.fontSize2XL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textMuted,
    marginBottom: Spacing.xl,
  },
  form: { gap: Spacing.md },
  showHide: { color: Colors.primary, fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium },
  forgotLink: { alignSelf: 'flex-end', marginTop: -Spacing.sm },
  forgotText: { color: Colors.secondary, fontSize: Typography.fontSizeSM },
  registerLink: { marginTop: Spacing.xl, alignItems: 'center' },
  registerText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  registerHighlight: { color: Colors.primary, fontWeight: Typography.fontWeightSemibold },

  demoSection: { marginBottom: Spacing['2xl'] },
  demoHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.xs },
  demoDivider: { flex: 1, height: 1, backgroundColor: Colors.border },
  demoLabel: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, fontWeight: Typography.fontWeightSemibold },
  demoSubtext: { textAlign: 'center', fontSize: Typography.fontSizeXS, color: Colors.textMuted, marginBottom: Spacing.md },
  demoButtons: { flexDirection: 'row', gap: Spacing.sm },
  demoBtn: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md, borderRadius: BorderRadius.md, gap: 4 },
  demoBtnZonal: { backgroundColor: '#FBE9E0' },
  demoBtnLeader: { backgroundColor: '#EDE7F6' },
  demoBtnVolunteer: { backgroundColor: '#E3F2FD' },
  demoBtnIcon: { fontSize: 20 },
  demoBtnText: { fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightSemibold, color: Colors.textSecondary, textAlign: 'center' },

  footer: { textAlign: 'center', fontSize: 11, color: Colors.textMuted, marginBottom: Spacing.xl },
});
