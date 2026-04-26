/**
 * Notification API 包裝。純 client-side：
 * - 申請權限
 * - app 開啟時為收藏的活動排定 setTimeout 提醒
 *
 * ⚠️ 限制：app 必須在 background tab 中開著才會觸發。
 * 真正的「app 關了還會推播」需要 Web Push API + 自架 push server（VAPID keys）+
 * Service Worker push handler。Phase 6 上線後若有需求再加（需要 Cloudflare Workers
 * 配合儲存 subscriptions、發送 push）。
 */

import type { Event } from '../types/event';

const DEFAULT_LEAD_MS = 60 * 60 * 1000; // 提前 1 小時
const MAX_AHEAD_MS = 24 * 60 * 60 * 1000; // 只排 24h 內的

const scheduled = new Map<string, ReturnType<typeof setTimeout>>();

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function notificationPermission(): NotificationPermission {
  if (!isNotificationSupported()) return 'denied';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  const result = await Notification.requestPermission();
  return result === 'granted';
}

/** 為單一 event 排定提醒（app 必須開著才有效） */
export function scheduleEventReminder(event: Event, leadTimeMs: number = DEFAULT_LEAD_MS): void {
  if (notificationPermission() !== 'granted') return;
  const startTime = new Date(event.startDate).getTime();
  const fireTime = startTime - leadTimeMs;
  const delay = fireTime - Date.now();
  if (delay <= 0 || delay > MAX_AHEAD_MS) return;

  // 取消舊的（避免重複）
  const existing = scheduled.get(event.id);
  if (existing) clearTimeout(existing);

  const handle = setTimeout(() => {
    try {
      new Notification(event.title, {
        body: `${event.venue.name ?? ''} · ${event.startDate.slice(11, 16)}`,
        icon: '/favicon.svg',
        tag: event.id,
      });
    } catch (e) {
      console.warn('[notif] show failed:', e);
    }
    scheduled.delete(event.id);
  }, delay);

  scheduled.set(event.id, handle);
}

/** 取消單一 event 提醒 */
export function cancelEventReminder(eventId: string): void {
  const h = scheduled.get(eventId);
  if (h) {
    clearTimeout(h);
    scheduled.delete(eventId);
  }
}

/** 批次排程（搭配 useFavorites 使用） */
export function scheduleReminders(events: Event[]): void {
  for (const e of events) scheduleEventReminder(e);
}
