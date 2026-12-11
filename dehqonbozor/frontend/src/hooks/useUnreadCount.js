import { useCallback, useEffect, useState } from 'react';
import { notificationService } from '../services/request.service';

const EVENT = 'notifications:changed';
export const emitNotificationsChanged = () => window.dispatchEvent(new Event(EVENT));

/**
 * Polls unread notifications count every 30s (MVP; Socket.io later).
 * Har 30 soniyada o'qilmagan bildirishnomalar sonini tekshiradi.
 */
export function useUnreadCount(enabled) {
  const [count, setCount] = useState(0);

  const refresh = useCallback(() => {
    if (!enabled) return;
    notificationService.unreadCount().then((r) => setCount(r.unread)).catch(() => {});
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return setCount(0);
    refresh();
    const id = setInterval(() => document.visibilityState === 'visible' && refresh(), 30_000);
    window.addEventListener(EVENT, refresh);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(id);
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [enabled, refresh]);

  return { count, refresh };
}
