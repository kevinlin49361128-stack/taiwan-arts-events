/**
 * 第三方行事曆「直接新增」URL scheme — 開啟分頁就進入該服務的「新增事件」介面，
 * 表單預填好，使用者按一下「儲存」即匯入。免 OAuth、免下載中介檔案。
 *
 * Apple Calendar 沒有公開 URL scheme（Apple 設計上 .ics 是 OS-native 方式：
 * iOS Safari 開 .ics 會自動跳 Calendar.app 對話框）— 維持下載 .ics。
 */

import type { Event } from '../types/event';

/** ISO 8601 → YYYYMMDDTHHMMSSZ（UTC，給 Google Calendar） */
function toGoogleDate(iso: string): string {
  const d = new Date(iso);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mn = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${yyyy}${mm}${dd}T${hh}${mn}${ss}Z`;
}

function venueLocation(e: Event): string {
  const venue = e.venue.name ? `${e.venue.name}, ` : '';
  return `${venue}${e.venue.address}`.trim();
}

function buildDescription(e: Event): string {
  const lines: string[] = [];
  if (e.description) lines.push(e.description);
  if (e.organizers?.length) lines.push(`主辦／演出：${e.organizers.join('、')}`);
  if (e.ticketUrl) lines.push(`購票：${e.ticketUrl}`);
  if (e.officialUrl) lines.push(`官方：${e.officialUrl}`);
  return lines.join('\n\n');
}

/**
 * Google Calendar 「新增事件」連結 — 點開直接進入填好的事件編輯頁。
 * 免 OAuth、免 API key、跨裝置（行動 + 桌面 + Web）。
 *
 * 文件：https://github.com/InteractionDesignFoundation/add-event-to-calendar-docs/blob/main/services/google.md
 */
export function googleCalendarAddUrl(e: Event): string {
  const p = new URLSearchParams();
  p.set('action', 'TEMPLATE');
  p.set('text', e.title);
  p.set('dates', `${toGoogleDate(e.startDate)}/${toGoogleDate(e.endDate)}`);
  const loc = venueLocation(e);
  if (loc) p.set('location', loc);
  const desc = buildDescription(e);
  if (desc) p.set('details', desc);
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

/**
 * Outlook (web) 新增事件連結。
 * 文件：https://github.com/InteractionDesignFoundation/add-event-to-calendar-docs/blob/main/services/outlook-web.md
 */
export function outlookCalendarAddUrl(e: Event): string {
  const p = new URLSearchParams();
  p.set('path', '/calendar/action/compose');
  p.set('rru', 'addevent');
  p.set('subject', e.title);
  p.set('startdt', e.startDate);
  p.set('enddt', e.endDate);
  const loc = venueLocation(e);
  if (loc) p.set('location', loc);
  const desc = buildDescription(e);
  if (desc) p.set('body', desc);
  return `https://outlook.live.com/calendar/0/deeplink/compose?${p.toString()}`;
}
