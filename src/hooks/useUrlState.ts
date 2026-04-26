import { useEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useFilters } from '../store/filters';
import { CITIES, type CityCode } from '../data/cities';
import { CATEGORIES } from '../data/categories';
import type { EventCategory } from '../types/event';

const VALID_CATS = new Set(Object.keys(CATEGORIES) as EventCategory[]);
const VALID_CITIES = new Set(Object.keys(CITIES) as CityCode[]);

/**
 * 雙向同步：filter store ↔ URL query string。
 *
 * URL params:
 *   ?city=KHH&month=2026-04&cat=music,exhibition&q=mozart
 *
 * 行為：
 *   - 載入時：從 URL 讀取 → 寫入 store（一次性）
 *   - store 變動：debounced 寫入 URL（replaceState 不汙染歷史）
 */
export function useUrlState() {
  const initRef = useRef(false);
  const { city, categories, monthCursor, search, setCity, toggleCategory, setMonthCursor, setSearch } =
    useFilters(
      useShallow((s) => ({
        city: s.city,
        categories: s.categories,
        monthCursor: s.monthCursor,
        search: s.search,
        setCity: s.setCity,
        toggleCategory: s.toggleCategory,
        setMonthCursor: s.setMonthCursor,
        setSearch: s.setSearch,
      })),
    );

  // 初始化：URL → store
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    const p = new URLSearchParams(window.location.search);
    const urlCity = p.get('city') as CityCode | null;
    if (urlCity && VALID_CITIES.has(urlCity)) setCity(urlCity);
    const urlMonth = p.get('month');
    if (urlMonth && /^\d{4}-\d{2}$/.test(urlMonth)) {
      const [y, m] = urlMonth.split('-').map(Number);
      setMonthCursor(new Date(y, m - 1, 1));
    }
    const urlCats = p.get('cat');
    if (urlCats) {
      const requested = urlCats.split(',').filter((c): c is EventCategory =>
        VALID_CATS.has(c as EventCategory),
      );
      // 用 set 比對：toggle 差異
      const current = new Set(useFilters.getState().categories);
      const target = new Set(requested);
      for (const c of current) if (!target.has(c)) toggleCategory(c);
      for (const c of target) if (!current.has(c)) toggleCategory(c);
    }
    const urlQ = p.get('q');
    if (urlQ) setSearch(urlQ);
  }, [setCity, setMonthCursor, setSearch, toggleCategory]);

  // store → URL（debounced）
  useEffect(() => {
    const t = setTimeout(() => {
      const p = new URLSearchParams();
      p.set('city', city);
      p.set(
        'month',
        `${monthCursor.getFullYear()}-${String(monthCursor.getMonth() + 1).padStart(2, '0')}`,
      );
      const sortedCats = [...categories].sort();
      if (sortedCats.length) p.set('cat', sortedCats.join(','));
      if (search.trim()) p.set('q', search.trim());
      const qs = p.toString();
      const url = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
      window.history.replaceState(null, '', url);
    }, 250);
    return () => clearTimeout(t);
  }, [city, categories, monthCursor, search]);
}
