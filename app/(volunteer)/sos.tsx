/**
 * KumbhSevak — Volunteer SOS / Emergency Screen
 * Audio recording, multilingual phrases, real Firebase notifications.
 */

import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Platform, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useAuthState } from '../../hooks/useAuth';
import { createIncident, createNotification } from '../../lib/firebase/firestore';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/Colors';
import { INCIDENT_CATEGORIES, ZONES } from '../../constants/Config';
import { EMERGENCY_PHRASES } from '../../lib/translation/service';

type Lang = 'en' | 'hi' | 'mr';
type InputMode = 'text' | 'audio';

export default function SOSScreen() {
  const router = useRouter();
  const { user, profile } = useAuthState();
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [incidentId, setIncidentId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [isRecording, setIsRecording] = useState(false);
  const [audioTranscript, setAudioTranscript] = useState('');
  const [selectedLang, setSelectedLang] = useState<Lang>((profile?.language as Lang) ?? 'en');

  const recognitionRef = useRef<any>(null);

  // Web Speech API for audio input
  function startSpeechRecognition() {
    if (Platform.OS !== 'web') {
      Alert.alert('Not supported', 'Audio recording is available on web browser. On mobile, please type your message.');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      Alert.alert('Not supported', 'Your browser does not support speech recognition. Please type your message.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = selectedLang === 'hi' ? 'hi-IN' : selectedLang === 'mr' ? 'mr-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognitionRef.current = recognition;

    recognition.onstart = () => setIsRecording(true);

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join('');
      setAudioTranscript(transcript);
      setDescription(transcript);
    };

    recognition.onerror = () => {
      setIsRecording(false);
      Alert.alert('Error', 'Speech recognition failed. Please type your message.');
    };

    recognition.onend = () => setIsRecording(false);

    recognition.start();
  }

  function stopSpeechRecognition() {
    recognitionRef.current?.stop();
    setIsRecording(false);
  }

  async function handleSOS() {
    if (!category) { setErrors({ category: 'Please select an emergency category' }); return; }
    if (!description.trim()) { setErrors({ description: 'Please describe the emergency' }); return; }
    setErrors({});

    if (Platform.OS === 'web') {
      const confirmed = window.confirm('🆘 CONFIRM EMERGENCY REPORT\n\nThis will immediately alert your Group Leader and Zonal Head.\nOnly use for genuine emergencies.\n\nSend SOS now?');
      if (!confirmed) return;
      await submitSOS();
    } else {
      Alert.alert('🆘 Confirm Emergency Report', 'This will immediately alert your Group Leader and Zonal Head.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Send SOS', style: 'destructive', onPress: submitSOS },
      ]);
    }
  }

  async function submitSOS() {
    if (!user?.uid) {
      if (typeof window !== 'undefined') window.alert('You must be signed in to submit an SOS report.');
      return;
    }
    setLoading(true);
    try {
      let lat: number | undefined;
      let lng: number | undefined;

      try {
        const perm = await Location.requestForegroundPermissionsAsync();
        if (perm.granted) {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
          lat = loc.coords.latitude;
          lng = loc.coords.longitude;
        }
      } catch { /* Location unavailable — proceed without */ }

      const cat = INCIDENT_CATEGORIES.find(c => c.id === category);
      const iid = `INC-2027-${String(Date.now()).slice(-5)}`;
      setIncidentId(iid);

      await createIncident({
        incidentId: iid,
        category,
        description: description.trim(),
        severity: (cat?.severity ?? 'medium') as any,
        status: 'Reported',
        reportedBy: user?.uid ?? '',
        reportedByName: profile?.fullName ?? 'Unknown Volunteer',
        reportedByRole: 'volunteer',
        zoneId: profile?.assignedZone,
        lat,
        lng,
        responseNotes: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDemo: false,
      });

      // Notify group leader
      if (profile?.groupLeaderUid) {
        await createNotification({
          recipientUid: profile.groupLeaderUid,
          type: 'sos',
          title: `🆘 SOS: ${cat?.label ?? category}`,
          titleHi: `🆘 आपातकाल: ${cat?.labelHi ?? category}`,
          titleMr: `🆘 आपत्कालीन: ${cat?.labelMr ?? category}`,
          body: `${profile.fullName} has reported an emergency at ${ZONES.find(z => z.id === profile.assignedZone)?.name ?? 'Unknown Zone'}.\n\nDescription: ${description.trim()}\n\nIncident ID: ${iid}${lat ? `\nLocation: ${lat.toFixed(4)}, ${lng?.toFixed(4)}` : ''}`,
          relatedId: iid,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }

      setSubmitted(true);
    } catch (e: any) {
      console.error('SOS error:', e);
      const errMsg = `Failed to submit emergency report: ${e?.message ?? 'Unknown error'}. Please call your group leader directly.`;
      if (typeof window !== 'undefined') {
        window.alert(errMsg);
      } else {
        Alert.alert('Error', errMsg);
      }
    } finally {
      setLoading(false);
    }
  }

  const lang = selectedLang;

  if (submitted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}><Text style={{ fontSize: 48 }}>✅</Text></View>
          <Text style={styles.successTitle}>Emergency Reported</Text>
          <Text style={styles.successSubtitle}>Incident ID: {incidentId}</Text>
          <Text style={styles.successBody}>
            Your group leader and zonal head have been alerted with your location and description. Stay at your current location if safe.
          </Text>
          <View style={styles.emergencyContacts}>
            <Text style={styles.emergencyContactsTitle}>Emergency Numbers</Text>
            <Text style={styles.emergencyContact}>🚨 Emergency Services: 112</Text>
            <Text style={styles.emergencyContact}>🏥 Ambulance: 108</Text>
            <Text style={styles.emergencyContact}>👮 Police: 100</Text>
          </View>
          <TouchableOpacity style={styles.successBtn} onPress={() => router.back()}>
            <Text style={styles.successBtnText}>Return to Dashboard</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>✕ Close</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🆘 Emergency Report</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>For immediate life-threatening emergencies, call 112 first.</Text>
        </View>

        {/* Language selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Language / भाषा / भाषा</Text>
          <View style={styles.langRow}>
            {(['en', 'hi', 'mr'] as Lang[]).map(l => (
              <TouchableOpacity key={l} style={[styles.langChip, selectedLang === l && styles.langChipActive]} onPress={() => setSelectedLang(l)}>
                <Text style={[styles.langChipText, selectedLang === l && styles.langChipTextActive]}>
                  {l === 'en' ? '🇮🇳 English' : l === 'hi' ? '🇮🇳 हिंदी' : '🇮🇳 मराठी'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Category */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {lang === 'hi' ? 'आपातकाल प्रकार' : lang === 'mr' ? 'आपत्कालीन प्रकार' : 'Emergency Category'} *
          </Text>
          {errors.category && <Text style={styles.fieldError}>{errors.category}</Text>}
          <View style={styles.categoryGrid}>
            {INCIDENT_CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryCard, category === cat.id && styles.categoryCardSelected, { borderColor: category === cat.id ? cat.color : Colors.border }]}
                onPress={() => setCategory(cat.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.categoryDot, { backgroundColor: cat.color }]} />
                <Text style={[styles.categoryLabel, category === cat.id && { color: cat.color, fontWeight: Typography.fontWeightBold }]}>
                  {lang === 'hi' ? cat.labelHi : lang === 'mr' ? cat.labelMr : cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Input mode toggle */}
        <View style={styles.section}>
          <View style={styles.inputModeRow}>
            <TouchableOpacity style={[styles.inputModeBtn, inputMode === 'text' && styles.inputModeBtnActive]} onPress={() => setInputMode('text')}>
              <Text style={[styles.inputModeBtnText, inputMode === 'text' && styles.inputModeBtnTextActive]}>✏️ Type</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.inputModeBtn, inputMode === 'audio' && styles.inputModeBtnActive]} onPress={() => setInputMode('audio')}>
              <Text style={[styles.inputModeBtnText, inputMode === 'audio' && styles.inputModeBtnTextActive]}>🎙️ Speak</Text>
            </TouchableOpacity>
          </View>

          {inputMode === 'text' ? (
            <TextInput
              style={styles.descInput}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              placeholder={
                lang === 'hi' ? 'आपात स्थिति का वर्णन करें...' :
                lang === 'mr' ? 'आपत्कालीन परिस्थिती वर्णन करा...' :
                'Describe the emergency — what is happening, where, how many affected...'
              }
              placeholderTextColor={Colors.textMuted}
            />
          ) : (
            <View style={styles.audioSection}>
              {Platform.OS === 'web' ? (
                <>
                  <TouchableOpacity
                    style={[styles.micBtn, isRecording && styles.micBtnActive]}
                    onPress={isRecording ? stopSpeechRecognition : startSpeechRecognition}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.micIcon}>{isRecording ? '⏹️' : '🎙️'}</Text>
                    <Text style={styles.micText}>{isRecording ? 'Tap to stop' : 'Tap to speak'}</Text>
                    {isRecording && <ActivityIndicator color="#FFF" size="small" />}
                  </TouchableOpacity>
                  {audioTranscript ? (
                    <View style={styles.transcriptBox}>
                      <Text style={styles.transcriptLabel}>Transcript ({lang.toUpperCase()}):</Text>
                      <Text style={styles.transcriptText}>{audioTranscript}</Text>
                      <Text style={styles.transcriptNote}>Transcript will be sent as the emergency description.</Text>
                    </View>
                  ) : (
                    <Text style={styles.audioHint}>
                      Speak clearly in {lang === 'hi' ? 'Hindi' : lang === 'mr' ? 'Marathi' : 'English'}. The recording will be transcribed automatically.
                    </Text>
                  )}
                </>
              ) : (
                <View style={styles.audioNativeFallback}>
                  <Text style={styles.audioNativeText}>🎙️ Audio input is available on web browser.</Text>
                  <Text style={styles.audioNativeSub}>On this device, please use the Type option.</Text>
                  <TouchableOpacity onPress={() => setInputMode('text')} style={styles.switchToTextBtn}>
                    <Text style={styles.switchToTextBtnText}>Switch to Text Input</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {errors.description && <Text style={styles.fieldError}>{errors.description}</Text>}
        </View>

        {/* Quick phrases */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {lang === 'hi' ? 'त्वरित वाक्यांश' : lang === 'mr' ? 'त्वरित वाक्ये' : 'Quick Phrases'}
          </Text>
          <View style={styles.phrasesWrap}>
            {EMERGENCY_PHRASES[lang].map((phrase, i) => (
              <TouchableOpacity key={i} style={styles.phraseChip} onPress={() => setDescription(prev => prev ? prev + ' ' + phrase : phrase)}>
                <Text style={styles.phraseText}>{phrase}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* SOS Button */}
        <View style={styles.sosContainer}>
          <TouchableOpacity style={[styles.sosButton, loading && styles.sosButtonDisabled]} onPress={handleSOS} disabled={loading} activeOpacity={0.8}>
            {loading ? (
              <ActivityIndicator color="#FFF" size="large" />
            ) : (
              <>
                <Text style={styles.sosBigIcon}>🆘</Text>
                <Text style={styles.sosButtonText}>
                  {lang === 'hi' ? 'SOS भेजें' : lang === 'mr' ? 'SOS पाठवा' : 'SEND SOS'}
                </Text>
                <Text style={styles.sosButtonSubtext}>
                  {lang === 'hi' ? 'नेता और क्षेत्र प्रमुख को सतर्क करें' : lang === 'mr' ? 'नेता आणि झोनल हेडला सतर्क करा' : 'Alert Group Leader & Zonal Head'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.footerNote}>
          Your location and report details will be shared with your team leader and zonal command.
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { width: 60 },
  backText: { color: Colors.textMuted, fontSize: Typography.fontSizeSM },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  scroll: { flex: 1 },
  warningBanner: { backgroundColor: Colors.emergencyLight, padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.emergency + '40' },
  warningText: { fontSize: Typography.fontSizeSM, color: Colors.emergency, lineHeight: 20, fontWeight: Typography.fontWeightMedium, textAlign: 'center' },
  section: { padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  sectionTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.md },
  fieldError: { color: Colors.error, fontSize: Typography.fontSizeXS, marginBottom: Spacing.sm },
  langRow: { flexDirection: 'row', gap: Spacing.sm },
  langChip: { flex: 1, paddingVertical: 8, paddingHorizontal: 12, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface, alignItems: 'center' },
  langChipActive: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  langChipText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  langChipTextActive: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  categoryCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1.5, backgroundColor: Colors.surface, gap: Spacing.sm, minWidth: '45%', flex: 1 },
  categoryCardSelected: { backgroundColor: '#FFF5F5' },
  categoryDot: { width: 10, height: 10, borderRadius: 5 },
  categoryLabel: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, flex: 1 },
  inputModeRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  inputModeBtn: { flex: 1, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center', backgroundColor: Colors.surface },
  inputModeBtnActive: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  inputModeBtnText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, fontWeight: Typography.fontWeightMedium },
  inputModeBtnTextActive: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
  descInput: { backgroundColor: Colors.surfaceAlt, borderWidth: 1.5, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, fontSize: Typography.fontSizeMD, color: Colors.textPrimary, minHeight: 100, textAlignVertical: 'top' },
  audioSection: { gap: Spacing.md },
  micBtn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.xl, padding: Spacing.xl, alignItems: 'center', gap: Spacing.sm },
  micBtnActive: { backgroundColor: Colors.emergency },
  micIcon: { fontSize: 36 },
  micText: { color: '#FFF', fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold },
  transcriptBox: { backgroundColor: Colors.surfaceAlt, borderRadius: BorderRadius.md, padding: Spacing.md, gap: 4 },
  transcriptLabel: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, fontWeight: Typography.fontWeightBold },
  transcriptText: { fontSize: Typography.fontSizeMD, color: Colors.textPrimary, lineHeight: 22 },
  transcriptNote: { fontSize: Typography.fontSizeXS, color: Colors.success, marginTop: 4 },
  audioHint: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, lineHeight: 20, textAlign: 'center' },
  audioNativeFallback: { backgroundColor: Colors.surfaceAlt, borderRadius: BorderRadius.md, padding: Spacing.xl, alignItems: 'center', gap: Spacing.md },
  audioNativeText: { fontSize: Typography.fontSizeMD, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium, textAlign: 'center' },
  audioNativeSub: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, textAlign: 'center' },
  switchToTextBtn: { paddingVertical: 8, paddingHorizontal: 20, backgroundColor: Colors.primary, borderRadius: BorderRadius.full },
  switchToTextBtnText: { color: '#FFF', fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold },
  phrasesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  phraseChip: { paddingVertical: 6, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceAlt, borderWidth: 1, borderColor: Colors.border },
  phraseText: { fontSize: Typography.fontSizeXS, color: Colors.textSecondary },
  sosContainer: { padding: Spacing['2xl'], alignItems: 'center' },
  sosButton: { width: 180, height: 180, borderRadius: 90, backgroundColor: Colors.emergency, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, ...Shadows.lg, shadowColor: Colors.emergency, shadowOpacity: 0.5 },
  sosButtonDisabled: { opacity: 0.6 },
  sosBigIcon: { fontSize: 44 },
  sosButtonText: { fontSize: 20, fontWeight: Typography.fontWeightExtraBold, color: '#FFF', letterSpacing: 2 },
  sosButtonSubtext: { fontSize: 10, color: 'rgba(255,255,255,0.8)', textAlign: 'center', paddingHorizontal: 16 },
  footerNote: { paddingHorizontal: Spacing['2xl'], fontSize: Typography.fontSizeXS, color: Colors.textMuted, textAlign: 'center', lineHeight: 18 },
  successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing['2xl'], gap: Spacing.lg },
  successIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.successLight, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontSize: Typography.fontSize2XL, fontWeight: Typography.fontWeightBold, color: Colors.success },
  successSubtitle: { fontSize: Typography.fontSizeMD, color: Colors.textMuted },
  successBody: { fontSize: Typography.fontSizeMD, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, maxWidth: 320 },
  emergencyContacts: { backgroundColor: Colors.emergencyLight, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm, alignSelf: 'stretch' },
  emergencyContactsTitle: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold, color: Colors.emergency },
  emergencyContact: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  successBtn: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, paddingHorizontal: Spacing['3xl'], borderRadius: BorderRadius.md },
  successBtnText: { color: '#FFF', fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold },
});
