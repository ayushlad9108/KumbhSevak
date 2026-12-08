/**
 * KumbhSevak — Leader Task Management
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/Colors';
import { DEMO_VOLUNTEERS } from '../../constants/DemoData';
import { ZONES, ROLES_IN_ZONE } from '../../constants/Config';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  assignedTo: string;
  zone: string;
  status: 'pending' | 'in_progress' | 'completed';
  dueDate: string;
}

const DEMO_TASKS: Task[] = [
  { id: 't1', title: 'Manage crowd near Ghat steps', description: 'Ensure orderly movement near the Ramkund steps during morning puja.', priority: 'high', assignedTo: 'Rahul Sharma', zone: 'ramkund', status: 'in_progress', dueDate: '2027-08-15' },
  { id: 't2', title: 'Help desk at Zone entrance', description: 'Assist pilgrims with directions and information at the main entrance.', priority: 'medium', assignedTo: 'Sunita Pawar', zone: 'ramkund', status: 'pending', dueDate: '2027-08-15' },
  { id: 't3', title: 'Monitor queue at water station', description: 'Ensure water distribution is orderly, assist elderly pilgrims.', priority: 'low', assignedTo: 'Amit Kulkarni', zone: 'ramkund', status: 'completed', dueDate: '2027-08-15' },
];

export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>(DEMO_TASKS);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');

  function handleCreate() {
    if (!title.trim() || !assignedTo || !dueDate) {
      Alert.alert('Incomplete', 'Please fill in title, assignee, and due date.');
      return;
    }
    const newTask: Task = {
      id: `t${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      priority,
      assignedTo,
      zone: 'ramkund',
      status: 'pending',
      dueDate,
    };
    setTasks(prev => [newTask, ...prev]);
    setCreating(false);
    setTitle(''); setDescription(''); setAssignedTo(''); setDueDate('');
    Alert.alert('Task Created', `Task assigned to ${assignedTo}`);
  }

  function handleStatusChange(id: string, status: Task['status']) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  }

  if (creating) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setCreating(false)}><Text style={styles.back}>✕ Cancel</Text></TouchableOpacity>
          <Text style={styles.headerTitle}>Create Task</Text>
        </View>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Card>
              <Input label="Task Title" value={title} onChangeText={setTitle} placeholder="Brief task description" required />
              <Input label="Details" value={description} onChangeText={setDescription} multiline numberOfLines={3} placeholder="More context..." containerStyle={{ marginTop: Spacing.md }} />

              <Text style={styles.fieldLabel}>Priority *</Text>
              <View style={styles.priorityRow}>
                {(['high', 'medium', 'low'] as const).map(p => (
                  <TouchableOpacity key={p} style={[styles.priorityChip, priority === p && styles.priorityChipSelected, priority === p && p === 'high' && styles.priorityHigh, priority === p && p === 'medium' && styles.priorityMedium, priority === p && p === 'low' && styles.priorityLow]} onPress={() => setPriority(p)}>
                    <Text style={[styles.priorityText, priority === p && styles.priorityTextSelected]}>{p.charAt(0).toUpperCase() + p.slice(1)}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.fieldLabel, { marginTop: Spacing.md }]}>Assign To *</Text>
              <View style={styles.volunteerOptions}>
                {DEMO_VOLUNTEERS.slice(0, 8).map((v, i) => (
                  <TouchableOpacity key={i} style={[styles.volunteerOption, assignedTo === v.name && styles.volunteerOptionSelected]} onPress={() => setAssignedTo(v.name)}>
                    <Text style={[styles.volunteerOptionText, assignedTo === v.name && styles.volunteerOptionTextSelected]}>{v.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Input label="Due Date (YYYY-MM-DD)" value={dueDate} onChangeText={setDueDate} placeholder="2027-08-15" containerStyle={{ marginTop: Spacing.md }} required />

              <Button label="Create & Assign Task" onPress={handleCreate} fullWidth style={{ marginTop: Spacing.xl }} variant="primary" />
            </Card>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tasks</Text>
        <TouchableOpacity style={styles.createBtn} onPress={() => setCreating(true)}>
          <Text style={styles.createBtnText}>+ New Task</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.demoBanner}><Text style={styles.demoText}>⚠️ Showing demo task data</Text></View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {tasks.length === 0 ? (
          <EmptyState icon="📋" title="No tasks" description="Create tasks to assign to your volunteers." actionLabel="Create Task" onAction={() => setCreating(true)} />
        ) : (
          <View style={styles.list}>
            {tasks.map(task => (
              <View key={task.id} style={[styles.taskCard, task.priority === 'high' && styles.taskHigh]}>
                <View style={styles.taskHeader}>
                  <Text style={styles.taskTitle}>{task.title}</Text>
                  <StatusBadge status={task.status} size="sm" />
                </View>
                <Text style={styles.taskDescription} numberOfLines={2}>{task.description}</Text>
                <View style={styles.taskMeta}>
                  <Text style={styles.taskMetaItem}>👤 {task.assignedTo}</Text>
                  <Text style={styles.taskMetaItem}>📅 {task.dueDate}</Text>
                  <View style={[styles.priorityBadge, task.priority === 'high' ? styles.priorityBadgeHigh : task.priority === 'medium' ? styles.priorityBadgeMedium : styles.priorityBadgeLow]}>
                    <Text style={styles.priorityBadgeText}>{task.priority}</Text>
                  </View>
                </View>
                {task.status !== 'completed' && (
                  <View style={styles.taskActions}>
                    {task.status === 'pending' && (
                      <TouchableOpacity style={styles.taskAction} onPress={() => handleStatusChange(task.id, 'in_progress')}>
                        <Text style={styles.taskActionText}>Start</Text>
                      </TouchableOpacity>
                    )}
                    {task.status === 'in_progress' && (
                      <TouchableOpacity style={[styles.taskAction, styles.taskActionDone]} onPress={() => handleStatusChange(task.id, 'completed')}>
                        <Text style={styles.taskActionText}>Complete</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.dark, borderBottomWidth: 1, borderBottomColor: '#1A2A26' },
  back: { color: Colors.accent, fontSize: Typography.fontSizeSM, marginRight: Spacing.md },
  headerTitle: { flex: 1, fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textOnDark },
  createBtn: { backgroundColor: Colors.secondary, paddingVertical: 6, paddingHorizontal: 14, borderRadius: BorderRadius.full },
  createBtnText: { color: '#FFF', fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightBold },
  demoBanner: { backgroundColor: '#FFF8E1', padding: Spacing.sm, alignItems: 'center' },
  demoText: { fontSize: Typography.fontSizeXS, color: '#795548' },
  scroll: { flex: 1 },
  list: { padding: Spacing.md, gap: Spacing.sm },
  taskCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border, gap: Spacing.sm },
  taskHigh: { borderLeftWidth: 3, borderLeftColor: Colors.emergency },
  taskHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  taskTitle: { flex: 1, fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  taskDescription: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, lineHeight: 18 },
  taskMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, alignItems: 'center' },
  taskMetaItem: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  priorityBadge: { paddingVertical: 2, paddingHorizontal: 8, borderRadius: BorderRadius.full },
  priorityBadgeHigh: { backgroundColor: Colors.errorLight },
  priorityBadgeMedium: { backgroundColor: Colors.warningLight },
  priorityBadgeLow: { backgroundColor: Colors.successLight },
  priorityBadgeText: { fontSize: 10, fontWeight: Typography.fontWeightBold, color: Colors.textSecondary },
  taskActions: { flexDirection: 'row', gap: Spacing.sm },
  taskAction: { backgroundColor: Colors.primary, paddingVertical: 5, paddingHorizontal: 14, borderRadius: BorderRadius.full },
  taskActionDone: { backgroundColor: Colors.success },
  taskActionText: { color: '#FFF', fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightBold },
  content: { padding: Spacing.lg },
  fieldLabel: { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightMedium, color: Colors.textSecondary, marginBottom: Spacing.sm },
  priorityRow: { flexDirection: 'row', gap: Spacing.sm },
  priorityChip: { flex: 1, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, alignItems: 'center' },
  priorityChipSelected: { borderColor: Colors.primary },
  priorityHigh: { backgroundColor: Colors.errorLight, borderColor: Colors.error },
  priorityMedium: { backgroundColor: Colors.warningLight, borderColor: Colors.warning },
  priorityLow: { backgroundColor: Colors.successLight, borderColor: Colors.success },
  priorityText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  priorityTextSelected: { fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  volunteerOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  volunteerOption: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surfaceAlt },
  volunteerOptionSelected: { borderColor: Colors.primary, backgroundColor: '#FBE9E0' },
  volunteerOptionText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted },
  volunteerOptionTextSelected: { color: Colors.primary, fontWeight: Typography.fontWeightBold },
});
