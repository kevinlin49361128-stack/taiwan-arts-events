import { useMemo } from 'react';
import Fuse from 'fuse.js';
import type { Event } from '../types/event';

/**
 * Fuse.js fuzzy search — 標題、場館、藝術家/作曲家。
 * 空 query 時回傳所有 events（不過 Fuse 重建）。
 */
export function useSearch(events: Event[], query: string): Event[] {
  const fuse = useMemo(
    () =>
      new Fuse(events, {
        // 不搜 description — 中文 description 常旁敲側擊提到其他場館，
        // 使用者搜場館名想要的是「在那裡舉辦」的活動，不是「介紹文裡提到」
        keys: [
          { name: 'title', weight: 2 },
          { name: 'venue.name', weight: 1.5 },
          { name: 'organizers', weight: 0.7 },
        ],
        // 中文 fuzzy 容易亂跳，threshold 拉緊；越接近 0 越嚴格
        threshold: 0.2,
        ignoreLocation: true,
        minMatchCharLength: 2,
      }),
    [events],
  );

  return useMemo(() => {
    const q = query.trim();
    if (!q) return events;
    return fuse.search(q).map((r) => r.item);
  }, [fuse, events, query]);
}
