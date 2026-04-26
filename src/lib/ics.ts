import { createEvent, type EventAttributes } from 'ics';
import type { Event } from '../types/event';

type DateArr = [number, number, number, number, number];

function dateToArr(iso: string): DateArr {
  const d = new Date(iso);
  return [
    d.getFullYear(),
    d.getMonth() + 1, // ics 套件用 1-indexed 月份
    d.getDate(),
    d.getHours(),
    d.getMinutes(),
  ];
}

/** 將 Event 轉成 .ics 檔字串 */
export function buildIcs(e: Event): string {
  const venuePart = e.venue.name ? `${e.venue.name}, ` : '';
  const location = `${venuePart}${e.venue.address}`.trim();

  const attrs: EventAttributes = {
    uid: e.id,
    title: e.title,
    description: buildDescription(e),
    location,
    start: dateToArr(e.startDate),
    end: dateToArr(e.endDate),
    productId: 'taiwan-arts-events',
    calName: '台灣藝文活動',
  };

  if (e.officialUrl) attrs.url = e.officialUrl;
  else if (e.ticketUrl) attrs.url = e.ticketUrl;

  if (e.venue.lat != null && e.venue.lng != null) {
    attrs.geo = { lat: e.venue.lat, lon: e.venue.lng };
  }

  const { error, value } = createEvent(attrs);
  if (error) throw error;
  if (!value) throw new Error('ics: empty value');
  return value;
}

function buildDescription(e: Event): string {
  const lines: string[] = [];
  if (e.description) lines.push(e.description);
  if (e.organizers?.length) lines.push(`主辦/演出：${e.organizers.join(', ')}`);
  if (e.ticketUrl) lines.push(`購票：${e.ticketUrl}`);
  if (e.officialUrl) lines.push(`官方：${e.officialUrl}`);
  return lines.join('\n');
}

/** 觸發瀏覽器下載 .ics 檔 */
export function downloadIcs(e: Event): void {
  const ics = buildIcs(e);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sanitizeFilename(e.title)}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sanitizeFilename(name: string): string {
  return name.replace(/[\\/:*?"<>|\n\r]/g, '_').slice(0, 60).trim() || 'event';
}
