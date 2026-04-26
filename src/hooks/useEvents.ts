import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useShallow } from 'zustand/react/shallow';
import { dateRangeBounds, useFilters } from '../store/filters';
import { adaptersForCity } from '../data/adapters/registry';
import {
  lookupCached,
  pendingGeocodeCount,
  requestGeocode,
  subscribeGeocode,
} from '../data/geocoder';
import type { Event } from '../types/event';
import { useSearch } from './useSearch';

/**
 * 主資料 hook：依當前 (city, categories) 拉所有 adapter，
 * 自動補位缺座標的事件，依 monthCursor 做月份過濾。
 *
 * 流程：
 *   1. React Query: adaptersForCity(city) → 平行 fetch → 合併去重（cacheKey: [city, categories]）
 *   2. 同步 applyGeocodes(events) — 套用 localStorage 中已存在的座標
 *   3. useEffect: 對缺座標的 event 入隊背景 geocode（1 req/sec）
 *   4. useSyncExternalStore: geocoder 完成新地址 → version++ → useMemo 重算
 *   5. 月份過濾：純 client-side
 */
export function useEvents() {
  const { city, categories, monthCursor, search, dateRange } = useFilters(
    useShallow((s) => ({
      city: s.city,
      categories: s.categories,
      monthCursor: s.monthCursor,
      search: s.search,
      dateRange: s.dateRange,
    })),
  );

  const sortedCats = [...categories].sort();

  const query = useQuery({
    queryKey: ['events', city, sortedCats],
    queryFn: async () => {
      const adapters = adaptersForCity(city);
      const settled = await Promise.allSettled(
        adapters.map((a) => a.fetch({ city, monthCursor, categories: sortedCats })),
      );

      const merged: Event[] = [];
      const seen = new Set<string>();
      settled.forEach((r, i) => {
        if (r.status === 'fulfilled') {
          for (const e of r.value) {
            if (seen.has(e.id)) continue;
            seen.add(e.id);
            merged.push(e);
          }
        } else {
          console.warn(`[useEvents] adapter ${adapters[i].id} failed:`, r.reason);
        }
      });
      return merged;
    },
    staleTime: 1000 * 60 * 60 * 24,
    gcTime: 1000 * 60 * 60 * 24,
  });

  // 訂閱 geocoder 版本：新地址解析完成時觸發 re-render
  // 用 useState + useEffect 而非 useSyncExternalStore — 後者在 React 19 + Zustand v5 + 多
  // 個 useFilters 同 component 內會觸發 hook order false-positive（已驗證）。
  const [geoVersion, setGeoVersion] = useState(0);
  useEffect(() => subscribeGeocode(() => setGeoVersion((v) => v + 1)), []);

  // 對缺座標的 event 入隊（background，不阻塞 render）
  useEffect(() => {
    const seen = new Set<string>();
    for (const e of query.data ?? []) {
      if (e.venue.lat == null && e.venue.address && !seen.has(e.venue.address)) {
        seen.add(e.venue.address);
        requestGeocode(e.venue.address);
      }
    }
  }, [query.data]);

  // 套用 geocode 結果（依 geoVersion 重算）
  const enriched = useMemo(() => {
    void geoVersion;
    return (query.data ?? []).map(applyGeocode);
  }, [query.data, geoVersion]);

  // 搜尋過濾（fuzzy）
  const searched = useSearch(enriched, search);

  // 日期過濾：dateRange（quick filter）優先於 monthCursor
  const monthFiltered = useMemo(() => {
    const bounds = dateRangeBounds(dateRange);
    if (bounds) {
      const [s, e] = bounds;
      return searched.filter((ev) => eventOverlapsRange(ev, s, e));
    }
    return searched.filter((ev) => eventOverlapsMonth(ev, monthCursor));
  }, [searched, monthCursor, dateRange]);

  return {
    events: monthFiltered,
    allFetched: searched,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
    pendingGeocodes: pendingGeocodeCount(),
  };
}

function applyGeocode(e: Event): Event {
  if (e.venue.lat != null && e.venue.lng != null) return e;
  if (!e.venue.address) return e;
  const g = lookupCached(e.venue.address);
  if (!g) return e; // undefined（未試）或 null（試過無結果）
  return {
    ...e,
    venue: { ...e.venue, lat: g.lat, lng: g.lng, geocoded: true },
  };
}

function eventOverlapsMonth(e: Event, monthCursor: Date): boolean {
  const monthStart = monthCursor.getTime();
  const monthEnd = new Date(
    monthCursor.getFullYear(),
    monthCursor.getMonth() + 1,
    1,
  ).getTime();
  const start = new Date(e.startDate).getTime();
  const end = new Date(e.endDate).getTime();
  return start < monthEnd && end >= monthStart;
}

function eventOverlapsRange(e: Event, rangeStart: Date, rangeEnd: Date): boolean {
  const start = new Date(e.startDate).getTime();
  const end = new Date(e.endDate).getTime();
  return start < rangeEnd.getTime() && end >= rangeStart.getTime();
}
