import { useMemo } from 'react';
import type { Event, EventCategory } from '../types/event';

export interface VenueGroup {
  /** 同 venue 的 cache key — `lat,lng` 取 4 位小數 */
  key: string;
  lat: number;
  lng: number;
  venueName: string;
  address: string;
  events: Event[];
  /** 主導類別（單一）／'mixed'（多類別）— 用來決定 marker 顏色 */
  category: EventCategory | 'mixed';
  /** 是否有「現在進行中」的活動（marker pulse 用） */
  hasLiveEvent: boolean;
}

/**
 * 把同一個座標的活動聚合成一個 VenueGroup。
 * 例：衛武營一個月 12 場演出 → 1 個 marker，popup 列表 12 場。
 *
 * 座標相近認定（小數 4 位 ≈ 11 公尺）— 同一棟建物的不同入口都會合併。
 */
export function useVenueGroups(events: Event[]): VenueGroup[] {
  return useMemo(() => {
    const now = Date.now();
    const map = new Map<string, VenueGroup>();
    for (const e of events) {
      if (e.venue.lat == null || e.venue.lng == null) continue;
      const key = `${e.venue.lat.toFixed(4)},${e.venue.lng.toFixed(4)}`;
      const isLive = (() => {
        const s = new Date(e.startDate).getTime();
        const t = new Date(e.endDate).getTime();
        return s <= now && now <= t;
      })();
      const existing = map.get(key);
      if (existing) {
        existing.events.push(e);
        if (existing.category !== 'mixed' && existing.category !== e.category) {
          existing.category = 'mixed';
        }
        if (isLive) existing.hasLiveEvent = true;
      } else {
        map.set(key, {
          key,
          lat: e.venue.lat,
          lng: e.venue.lng,
          venueName: e.venue.name || '（未填場館）',
          address: e.venue.address,
          events: [e],
          category: e.category,
          hasLiveEvent: isLive,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.events.length - a.events.length);
  }, [events]);
}
