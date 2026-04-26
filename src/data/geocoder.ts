/**
 * Nominatim (OSM) geocoder + localStorage 永久快取。
 *
 * 設計：
 *  - lookupCached(address) — 同步讀取，給 component render 用
 *  - requestGeocode(address) — 入隊背景查詢，1 req/sec（Nominatim ToS）
 *  - subscribeGeocode(fn) — 任何新地址解析完都會通知，搭配 useSyncExternalStore
 *
 * 結果存於 localStorage：
 *   key: 'geocode:v1'
 *   value: { [address]: { lat, lng } | null }   // null = 試過但無結果
 *
 * 為什麼不寫死過期：地址轉座標幾乎不會變，永久快取沒問題。
 */

const CACHE_KEY = 'geocode:v1';
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const RATE_DELAY_MS = 1100; // 留 100ms buffer

type GeoResult = { lat: number; lng: number } | null;

// ---------- Cache ----------
let cache: Record<string, GeoResult> | null = null;

function loadCache(): Record<string, GeoResult> {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
  } catch {
    cache = {};
  }
  return cache!;
}

function saveCache() {
  if (cache) localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
}

/** 同步讀取快取。 undefined = 尚未試過； null = 試過但無結果； object = 有結果 */
export function lookupCached(address: string): GeoResult | undefined {
  if (!address) return null;
  const c = loadCache();
  return Object.prototype.hasOwnProperty.call(c, address) ? c[address] : undefined;
}

// ---------- Subscription ----------
const listeners = new Set<() => void>();
let version = 0;

export function subscribeGeocode(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getGeocodeVersion(): number {
  return version;
}

function notify() {
  version++;
  listeners.forEach((fn) => fn());
}

// ---------- Rate-limited queue ----------
const queue: string[] = [];
const inFlight = new Set<string>();
let running = false;

async function fetchOne(address: string): Promise<GeoResult> {
  const url = `${NOMINATIM_URL}?q=${encodeURIComponent(address)}&format=json&limit=1&countrycodes=tw`;
  try {
    const res = await fetch(url, {
      headers: { 'Accept-Language': 'zh-TW' },
    });
    if (!res.ok) return null;
    const arr = await res.json();
    if (!Array.isArray(arr) || arr.length === 0) return null;
    const lat = parseFloat(arr[0].lat);
    const lng = parseFloat(arr[0].lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return { lat, lng };
  } catch (e) {
    console.warn('[geocoder] fetch failed:', address, e);
    return null;
  }
}

async function tick() {
  if (running) return;
  running = true;
  try {
    while (queue.length > 0) {
      const address = queue.shift()!;
      // 重複檢查 — 可能在排隊期間被別人填入
      if (lookupCached(address) !== undefined) {
        inFlight.delete(address);
        continue;
      }
      const result = await fetchOne(address);
      const c = loadCache();
      c[address] = result;
      saveCache();
      inFlight.delete(address);
      notify();
      if (queue.length > 0) {
        await new Promise((r) => setTimeout(r, RATE_DELAY_MS));
      }
    }
  } finally {
    running = false;
  }
}

export function requestGeocode(address: string): void {
  if (!address) return;
  if (lookupCached(address) !== undefined) return;
  if (inFlight.has(address)) return;
  inFlight.add(address);
  queue.push(address);
  void tick();
}

export function pendingGeocodeCount(): number {
  return queue.length + (running ? 1 : 0);
}
