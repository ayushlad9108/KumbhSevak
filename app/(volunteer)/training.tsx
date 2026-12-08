/**
 * KumbhSevak — Training Modules
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthState } from '../../hooks/useAuth';
import { getTrainingProgress, updateTrainingProgress, awardPoints } from '../../lib/firebase/firestore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { DEMO_TRAINING_MODULES } from '../../constants/DemoData';
import { POINTS_CONFIG } from '../../constants/Config';
import type { TrainingProgress, QuizQuestion } from '../../types';

export default function TrainingScreen() {
  const { user, profile } = useAuthState();
  const [progress, setProgress] = useState<TrainingProgress[]>([]);
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [quizMode, setQuizMode] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) loadProgress();
  }, [user]);

  async function loadProgress() {
    if (!user) return;
    try {
      const p = await getTrainingProgress(user.uid);
      setProgress(p);
    } catch {}
  }

  function getModuleProgress(moduleId: string) {
    return progress.find(p => p.moduleId === moduleId);
  }

  function getOverallProgress() {
    const total = DEMO_TRAINING_MODULES.length;
    const done = DEMO_TRAINING_MODULES.filter(m => getModuleProgress(m.id)?.completed).length;
    return { total, done, percent: total > 0 ? Math.round((done / total) * 100) : 0 };
  }

  async function markModuleComplete(moduleId: string, quizScore?: number) {
    if (!user) return;
    setLoading(true);
    try {
      const module = DEMO_TRAINING_MODULES.find(m => m.id === moduleId);
      const quizPassed = quizScore !== undefined && module ? quizScore >= module.passingScore : undefined;

      await updateTrainingProgress({
        volunteerUid: user.uid,
        moduleId,
        completed: true,
        quizScore,
        quizPassed,
        completedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      await awardPoints({
        volunteerUid: user.uid,
        points: POINTS_CONFIG.trainingModule,
        reason: `Completed training module: ${module?.title}`,
        category: 'training',
        relatedId: moduleId,
        createdAt: new Date().toISOString(),
      });

      if (quizPassed) {
        await awardPoints({
          volunteerUid: user.uid,
          points: POINTS_CONFIG.trainingQuiz,
          reason: `Quiz passed: ${module?.title} (${quizScore}%)`,
          category: 'training',
          relatedId: moduleId,
          createdAt: new Date().toISOString(),
        });
      }

      await loadProgress();
      Alert.alert('Module Completed! 🎉', `+${POINTS_CONFIG.trainingModule} points earned!${quizPassed ? `\n+${POINTS_CONFIG.trainingQuiz} bonus for quiz pass!` : ''}`);
    } catch {
      Alert.alert('Error', 'Failed to save progress.');
    } finally {
      setLoading(false);
      setActiveModule(null);
      setQuizMode(false);
      setQuizAnswers([]);
      setQuizSubmitted(false);
    }
  }

  function handleQuizSubmit() {
    const module = DEMO_TRAINING_MODULES.find(m => m.id === activeModule);
    if (!module?.quizQuestions?.length) return;

    const correct = module.quizQuestions.filter((q, i) => quizAnswers[i] === q.correctIndex).length;
    const score = Math.round((correct / module.quizQuestions.length) * 100);
    setQuizSubmitted(true);

    setTimeout(() => {
      markModuleComplete(activeModule!, score);
    }, 1500);
  }

  const { total, done, percent } = getOverallProgress();
  const activeModuleData = DEMO_TRAINING_MODULES.find(m => m.id === activeModule);

  if (activeModule && activeModuleData) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => { setActiveModule(null); setQuizMode(false); setQuizAnswers([]); setQuizSubmitted(false); }}>
            <Text style={styles.backBtn}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{activeModuleData.title}</Text>
        </View>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            {!quizMode ? (
              <Card>
                <View style={styles.moduleHeader}>
                  {activeModuleData.isMandatory && <Text style={styles.mandatoryBadge}>MANDATORY</Text>}
                  <Text style={styles.moduleDuration}>⏱ {activeModuleData.durationMinutes} min</Text>
                </View>
                <Text style={styles.moduleTitle}>{activeModuleData.title}</Text>
                <Text style={styles.moduleBody}>{activeModuleData.description}</Text>

                {(activeModuleData as any).videoURL && (
                  <TouchableOpacity style={styles.videoPlaceholder}>
                    <Text style={styles.videoIcon}>▶️</Text>
                    <Text style={styles.videoText}>Watch Training Video</Text>
                  </TouchableOpacity>
                )}

                <Text style={styles.moduleContent}>
                  This training module covers essential knowledge and practices for Nashik Kumbh Mela 2027. As a KumbhSevak volunteer, you are expected to understand your responsibilities, follow protocols, and prioritize pilgrim safety at all times.{'\n\n'}
                  Key learning objectives:{'\n'}
                  • Understand your assigned role and responsibilities{'\n'}
                  • Know the escalation procedures for incidents{'\n'}
                  • Identify and respond to common emergency scenarios{'\n'}
                  • Maintain professional conduct throughout the event
                </Text>

                <View style={styles.moduleActions}>
                  {activeModuleData.quizQuestions && activeModuleData.quizQuestions.length > 0 ? (
                    <Button label="Take Quiz" onPress={() => setQuizMode(true)} fullWidth />
                  ) : (
                    <Button label="Mark Complete" onPress={() => markModuleComplete(activeModule)} loading={loading} fullWidth variant="success" />
                  )}
                </View>
              </Card>
            ) : (
              <Card>
                <Text style={styles.quizTitle}>Module Quiz</Text>
                <Text style={styles.quizSubtitle}>Passing score: {activeModuleData.passingScore}%</Text>

                {activeModuleData.quizQuestions!.map((q, qi) => (
                  <View key={q.id} style={styles.question}>
                    <Text style={styles.questionText}>{qi + 1}. {q.question}</Text>
                    {q.options.map((opt, oi) => {
                      const selected = quizAnswers[qi] === oi;
                      const correct = quizSubmitted && oi === q.correctIndex;
                      const wrong = quizSubmitted && selected && oi !== q.correctIndex;
                      return (
                        <TouchableOpacity
                          key={oi}
                          style={[styles.option, selected && styles.optionSelected, correct && styles.optionCorrect, wrong && styles.optionWrong]}
                          onPress={() => {
                            if (quizSubmitted) return;
                            const updated = [...quizAnswers];
                            updated[qi] = oi;
                            setQuizAnswers(updated);
                          }}
                          disabled={quizSubmitted}
                        >
                          <Text style={[styles.optionText, (correct || (selected && !quizSubmitted)) && styles.optionTextSelected]}>
                            {String.fromCharCode(65 + oi)}. {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ))}

                {!quizSubmitted && (
                  <Button label="Submit Answers" onPress={handleQuizSubmit} fullWidth disabled={quizAnswers.filter(a => a !== undefined).length < activeModuleData.quizQuestions!.length} style={{ marginTop: Spacing.lg }} />
                )}
                {quizSubmitted && <Text style={styles.quizPending}>Saving results...</Text>}
              </Card>
            )}
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Training Modules</Text>
      </View>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Progress Overview */}
          <Card style={styles.progressCard}>
            <Text style={styles.progressTitle}>Overall Progress</Text>
            <View style={styles.progressRow}>
              <Text style={styles.progressFraction}>{done}/{total} modules</Text>
              <Text style={styles.progressPercent}>{percent}%</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${percent}%` }]} />
            </View>
          </Card>

          {/* Module List */}
          {DEMO_TRAINING_MODULES.map(m => {
            const p = getModuleProgress(m.id);
            const isComplete = p?.completed;
            return (
              <TouchableOpacity key={m.id} style={[styles.moduleCard, isComplete && styles.moduleCardComplete]} onPress={() => setActiveModule(m.id)} activeOpacity={0.8}>
                <View style={styles.moduleCardLeft}>
                  <Text style={styles.moduleCardIcon}>{isComplete ? '✅' : m.isMandatory ? '⚠️' : '📖'}</Text>
                  <View style={styles.moduleCardInfo}>
                    <Text style={styles.moduleCardTitle}>{m.title}</Text>
                    <Text style={styles.moduleCardMeta}>{m.durationMinutes} min · {m.isMandatory ? 'Mandatory' : 'Optional'}</Text>
                    {p?.quizScore !== undefined && <Text style={styles.quizScore}>Quiz: {p.quizScore}% {p.quizPassed ? '✓' : '✗'}</Text>}
                  </View>
                </View>
                <Text style={styles.moduleCardArrow}>→</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: Spacing.md },
  backBtn: { color: Colors.primary, fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium },
  headerTitle: { flex: 1, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.md },
  progressCard: { marginBottom: Spacing.sm },
  progressTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  progressFraction: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  progressPercent: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.primary },
  progressBarBg: { height: 8, backgroundColor: Colors.border, borderRadius: 4 },
  progressBarFill: { height: 8, backgroundColor: Colors.primary, borderRadius: 4 },
  moduleCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, gap: Spacing.md },
  moduleCardComplete: { borderColor: Colors.success, backgroundColor: Colors.successLight },
  moduleCardLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  moduleCardIcon: { fontSize: 24 },
  moduleCardInfo: { flex: 1, gap: 2 },
  moduleCardTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightSemibold, color: Colors.textPrimary },
  moduleCardMeta: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  moduleCardArrow: { color: Colors.textMuted, fontSize: Typography.fontSizeLG },
  quizScore: { fontSize: Typography.fontSizeXS, color: Colors.success, fontWeight: Typography.fontWeightMedium },
  moduleHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  mandatoryBadge: { fontSize: Typography.fontSizeXS, color: Colors.warning, fontWeight: Typography.fontWeightBold, backgroundColor: Colors.warningLight, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  moduleDuration: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  moduleTitle: { fontSize: Typography.fontSizeXL, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  moduleBody: { fontSize: Typography.fontSizeMD, color: Colors.textSecondary, lineHeight: 24, marginBottom: Spacing.lg },
  videoPlaceholder: { backgroundColor: Colors.dark, borderRadius: BorderRadius.md, padding: Spacing['2xl'], alignItems: 'center', marginBottom: Spacing.lg, gap: Spacing.sm },
  videoIcon: { fontSize: 32 },
  videoText: { color: Colors.textOnDark, fontSize: Typography.fontSizeMD },
  moduleContent: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, lineHeight: 22, marginBottom: Spacing.lg },
  moduleActions: { marginTop: Spacing.md },
  quizTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: 4 },
  quizSubtitle: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, marginBottom: Spacing.xl },
  question: { marginBottom: Spacing.xl, gap: Spacing.sm },
  questionText: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightSemibold, color: Colors.textPrimary },
  option: { padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surfaceAlt },
  optionSelected: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  optionCorrect: { borderColor: Colors.success, backgroundColor: Colors.successLight },
  optionWrong: { borderColor: Colors.error, backgroundColor: Colors.errorLight },
  optionText: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  optionTextSelected: { color: Colors.primary, fontWeight: Typography.fontWeightMedium },
  quizPending: { textAlign: 'center', color: Colors.textMuted, marginTop: Spacing.md },
});
