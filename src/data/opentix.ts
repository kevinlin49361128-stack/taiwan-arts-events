/**
 * OPENTIX 兩廳院文化生活 enrichment client.
 *
 * 設計同 geocoder：
 *   - lookupCached(programId)  同步讀，給 render 用
 *   - requestEnrichment(programId)  入隊背景拉
 *   - subscribe(fn)  新資料來時通知
 *
 * 啟用：在 .env.local 加 VITE_OPENTIX_SCRAPER_URL=https://....workers.dev
 * 沒設就 noop（lookup 永遠回 undefined，request 不送）
 */

const WORKER_URL = import.meta.env.VITE_OPENTIX_SCRAPER_URL as string | undefined;
const CACHE_KEY = 'opentix:v1';
const RATE_DELAY_MS = 600; // 不要太快，禮貌爬

export interface OpentixEnrichment {
  title?: string;
  performers?: string[];
  composers?: string[];
  program?: string[];
  description?: string;
  image?: string;
}

let cache: Record<string, OpentixEnrichment | null> | null = null;

function loadCache(): Record<string, OpentixEnrichment | null> {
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

export function isOpentixEnabled(): boolean {
  return typeof WORKER_URL === 'string' && WORKER_URL.length > 0;
}

/** 從 OPENTIX URL 抽出 program id */
export function extractOpentixId(url: string | undefined): string | null {
  if (!url) return null;
  const m = url.match(/opentix\.life\/program\/(\d+)/);
  return m ? m[1] : null;
}

export function lookupCached(programId: string): OpentixEnrichment | null | undefined {
  const c = loadCache();
  return Object.prototype.hasOwnProperty.call(c, programId) ? c[programId] : undefined;
}

const listeners = new Set<() => void>();
let version = 0;

export function subscribeOpentix(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getOpentixVersion(): number {
  return version;
}

function notify() {
  version++;
  listeners.forEach((fn) => fn());
}

const queue: string[] = [];
const inFlight = new Set<string>();
let running = false;

async function fetchOne(id: string): Promise<OpentixEnrichment | null> {
  if (!WORKER_URL) return null;
  try {
    const res = await fetch(`${WORKER_URL.replace(/\/$/, '')}/program/${id}`);
    if (!res.ok) return null;
    const data = (await res.json()) as OpentixEnrichment & { error?: string };
    if (data.error) return null;
    return data;
  } catch (e) {
    console.warn('[opentix] fetch failed:', id, e);
    return null;
  }
}

async function tick() {
  if (running) return;
  running = true;
  try {
    while (queue.length > 0) {
      const id = queue.shift()!;
      if (lookupCached(id) !== undefined) {
        inFlight.delete(id);
        continue;
      }
      const result = await fetchOne(id);
      const c = loadCache();
      c[id] = result;
      saveCache();
      inFlight.delete(id);
      notify();
      if (queue.length > 0) {
        await new Promise((r) => setTimeout(r, RATE_DELAY_MS));
      }
    }
  } finally {
    running = false;
  }
}

export function requestEnrichment(programId: string): void {
  if (!isOpentixEnabled()) return;
  if (!programId) return;
  if (lookupCached(programId) !== undefined) return;
  if (inFlight.has(programId)) return;
  inFlight.add(programId);
  queue.push(programId);
  void tick();
}
