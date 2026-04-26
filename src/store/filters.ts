import { create } from 'zustand';
import { DEFAULT_CITY, type CityCode } from '../data/cities';
import { DEFAULT_CATEGORIES } from '../data/categories';
import type { EventCategory } from '../types/event';

/** 取得當前月份的第一天 00:00（local time） */
function thisMonthStart(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

interface FiltersState {
  city: CityCode;
  categories: EventCategory[];
  monthCursor: Date;
  /** 月曆中被選取的單日（顯示當日活動清單）；null = 未選 */
  selectedDate: Date | null;
  /** 搜尋字串（fuzzy match 於標題/場館/藝術家/描述） */
  search: string;
  /** 暫態：點側欄某活動 → MapPanel 飛到該座標。token 是時戳，地圖每次 token 變動就 fly。 */
  focusLocation: { lat: number; lng: number; token: number } | null;
  /** 是否在地圖上顯示主要文化場館地標 */
  showLandmarks: boolean;
  /** 日期區間 quick filter；null 代表整月 */
  dateRange: 'today' | 'weekend' | 'next7' | null;

  setCity: (city: CityCode) => void;
  toggleCategory: (cat: EventCategory) => void;
  setMonthCursor: (d: Date) => void;
  shiftMonth: (delta: -1 | 1) => void;
  setSelectedDate: (d: Date | null) => void;
  setSearch: (q: string) => void;
  focusOn: (lat: number, lng: number) => void;
  toggleLandmarks: () => void;
  setDateRange: (r: 'today' | 'weekend' | 'next7' | null) => void;
}

export const useFilters = create<FiltersState>((set) => ({
  city: DEFAULT_CITY,
  categories: DEFAULT_CATEGORIES,
  monthCursor: thisMonthStart(),
  selectedDate: null,
  search: '',
  focusLocation: null,
  showLandmarks: true,
  dateRange: null,

  setCity: (city) => set({ city }),
  toggleCategory: (cat) =>
    set((s) => ({
      categories: s.categories.includes(cat)
        ? s.categories.filter((c) => c !== cat)
        : [...s.categories, cat],
    })),
  setMonthCursor: (monthCursor) => set({ monthCursor, selectedDate: null }),
  shiftMonth: (delta) =>
    set((s) => {
      const m = s.monthCursor;
      return {
        monthCursor: new Date(m.getFullYear(), m.getMonth() + delta, 1),
        selectedDate: null,
      };
    }),
  setSelectedDate: (selectedDate) => set({ selectedDate }),
  setSearch: (search) => set({ search }),
  focusOn: (lat, lng) => set({ focusLocation: { lat, lng, token: Date.now() } }),
  toggleLandmarks: () => set((s) => ({ showLandmarks: !s.showLandmarks })),
  setDateRange: (dateRange) => set({ dateRange }),
}));

/** 計算當前 dateRange 的 [start, end) — null 代表不過濾 */
export function dateRangeBounds(r: 'today' | 'weekend' | 'next7' | null): [Date, Date] | null {
  if (!r) return null;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (r === 'today') {
    const end = new Date(todayStart);
    end.setDate(end.getDate() + 1);
    return [todayStart, end];
  }
  if (r === 'next7') {
    const end = new Date(todayStart);
    end.setDate(end.getDate() + 7);
    return [todayStart, end];
  }
  if (r === 'weekend') {
    // 找最近的週六起到週日結束（含當週若還沒過）
    const dow = todayStart.getDay(); // 0=Sun..6=Sat
    const start = new Date(todayStart);
    if (dow === 0) {
      // 今天週日：本週末 = 昨天週六 ~ 今天
      start.setDate(start.getDate() - 1);
    } else if (dow === 6) {
      // 今天週六
    } else {
      // 工作日：下週六到日
      start.setDate(start.getDate() + (6 - dow));
    }
    const end = new Date(start);
    end.setDate(end.getDate() + 2);
    return [start, end];
  }
  return null;
}
