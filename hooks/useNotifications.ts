/**
 * KumbhSevak — Notifications Hook
 */

import { useState, useEffect } from 'react';
import { subscribeToNotifications, markNotificationRead } from '../lib/firebase/firestore';
import type { Notification } from '../types';

export function useNotifications(uid: string | undefined) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!uid) return;
    const unsub = subscribeToNotifications(uid, notifs => {
      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.read).length);
    });
    return unsub;
  }, [uid]);

  const markRead = async (id: string) => {
    await markNotificationRead(id);
  };

  return { notifications, unreadCount, markRead };
}
