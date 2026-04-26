import { useMemo } from 'react';
import type { Event, EventCategory } from '../types/event';

export interface DayEvents {
  /** ISO date "yyyy-mm-dd" — local date */
  dateKey: string;
  events: Event[];
  /** 各類別當日活動數量 */
  categoryCounts: Partial<Record<EventCategory, number>>;
}

/** 把 events 依「該日有」分組（跨日活動會出現在每一天） */
export function useDayEvents(events: Event[]): Map<string, DayEvents> {
  return useMemo(() => {
    const map = new Map<string, DayEvents>();

    for (const e of events) {
      const start = new Date(e.startDate);
      const end = new Date(e.endDate);
      // 走訪 start 到 end 的每一天
      const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const finalDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      // 安全上限：跨年活動不超過 366 天放進月曆（避免 2024-2034 那種展覽爆量）
      let safety = 400;
      while (cursor.getTime() <= finalDay.getTime() && safety-- > 0) {
        const k = isoDate(cursor);
        let bucket = map.get(k);
        if (!bucket) {
          bucket = { dateKey: k, events: [], categoryCounts: {} };
          map.set(k, bucket);
        }
        bucket.events.push(e);
        bucket.categoryCounts[e.category] = (bucket.categoryCounts[e.category] ?? 0) + 1;
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    return map;
  }, [events]);
}

export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
