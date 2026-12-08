import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { requestPasswordReset } from '../../lib/firebase/auth';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleReset() {
    if (!email.trim()) return;
    setLoading(true);
    try {
      await requestPasswordReset(email.trim().toLowerCase());
      setSent(true);
    } catch {
      Alert.alert('Error', 'Failed to send reset email. Please check the email address.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.back} onPress={() => router.back()}>← Back to Sign In</Text>
        <Text style={styles.title}>Reset Password</Text>
        {sent ? (
          <View style={styles.successBox}>
            <Text style={styles.successIcon}>✉️</Text>
            <Text style={styles.successText}>Password reset email sent. Please check your inbox.</Text>
            <Button label="Back to Sign In" onPress={() => router.replace('/(auth)/login')} fullWidth variant="outline" />
          </View>
        ) : (
          <>
            <Text style={styles.subtitle}>Enter your registered email to receive a password reset link.</Text>
            <Input label="Email Address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="email@example.com" required />
            <Button label="Send Reset Link" onPress={handleReset} loading={loading} fullWidth style={styles.btn} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, padding: Spacing['2xl'], gap: Spacing.lg },
  back: { color: Colors.primary, fontSize: Typography.fontSizeSM },
  title: { fontSize: Typography.fontSize2XL, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  subtitle: { fontSize: Typography.fontSizeMD, color: Colors.textMuted, lineHeight: 22 },
  btn: { marginTop: Spacing.md },
  successBox: { alignItems: 'center', gap: Spacing.lg, paddingTop: Spacing['3xl'] },
  successIcon: { fontSize: 48 },
  successText: { fontSize: Typography.fontSizeMD, color: Colors.success, textAlign: 'center' },
});
