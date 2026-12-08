/**
 * KumbhSevak — Offline Queue
 *
 * Queues actions locally when the device is offline and
 * replays them when connectivity is restored.
 *
 * Uses AsyncStorage for persistence.
 * Clearly distinguishes locally queued from server-confirmed actions.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const QUEUE_KEY = '@kumbhsevak/offline_queue';
const CACHED_ASSIGNMENTS_KEY = '@kumbhsevak/cached_assignments';
const CACHED_EMERGENCY_CONTACTS_KEY = '@kumbhsevak/cached_emergency_contacts';
const CACHED_TRAINING_KEY = '@kumbhsevak/cached_training';

export type QueuedActionType =
  | 'submit_availability'
  | 'update_location'
  | 'record_attendance'
  | 'create_incident';

export interface QueuedAction {
  id: string;
  type: QueuedActionType;
  payload: Record<string, unknown>;
  createdAt: string;
  confirmed: false; // Always false — these are unconfirmed local actions
}

// ─── Queue Management ─────────────────────────────────────────────────────────

export async function enqueueAction(
  type: QueuedActionType,
  payload: Record<string, unknown>
): Promise<void> {
  const queue = await getQueue();
  const action: QueuedAction = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
    type,
    payload,
    createdAt: new Date().toISOString(),
    confirmed: false,
  };
  queue.push(action);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function getQueue(): Promise<QueuedAction[]> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as QueuedAction[];
  } catch {
    return [];
  }
}

export async function removeFromQueue(actionId: string): Promise<void> {
  const queue = await getQueue();
  const updated = queue.filter(a => a.id !== actionId);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(updated));
}

export async function clearQueue(): Promise<void> {
  await AsyncStorage.removeItem(QUEUE_KEY);
}

export async function getQueueCount(): Promise<number> {
  const queue = await getQueue();
  return queue.length;
}

// ─── Cache ────────────────────────────────────────────────────────────────────

export async function cacheAssignments(assignments: unknown[]): Promise<void> {
  await AsyncStorage.setItem(CACHED_ASSIGNMENTS_KEY, JSON.stringify({
    data: assignments,
    cachedAt: new Date().toISOString(),
  }));
}

export async function getCachedAssignments(): Promise<unknown[]> {
  const raw = await AsyncStorage.getItem(CACHED_ASSIGNMENTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return parsed.data ?? [];
  } catch {
    return [];
  }
}

export async function cacheEmergencyContacts(contacts: unknown[]): Promise<void> {
  await AsyncStorage.setItem(CACHED_EMERGENCY_CONTACTS_KEY, JSON.stringify({
    data: contacts,
    cachedAt: new Date().toISOString(),
  }));
}

export async function getCachedEmergencyContacts(): Promise<unknown[]> {
  const raw = await AsyncStorage.getItem(CACHED_EMERGENCY_CONTACTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return parsed.data ?? [];
  } catch {
    return [];
  }
}

export async function cacheTrainingModules(modules: unknown[]): Promise<void> {
  await AsyncStorage.setItem(CACHED_TRAINING_KEY, JSON.stringify({
    data: modules,
    cachedAt: new Date().toISOString(),
  }));
}

export async function getCachedTrainingModules(): Promise<unknown[]> {
  const raw = await AsyncStorage.getItem(CACHED_TRAINING_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return parsed.data ?? [];
  } catch {
    return [];
  }
}
