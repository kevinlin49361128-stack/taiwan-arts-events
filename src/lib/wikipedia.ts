/**
 * Wikipedia REST API summary fetcher（zh / en / ja）
 * 免費、無 API key、CORS 開放、回應有縮圖 + 一段 abstract。
 *
 * Endpoint: https://{lang}.wikipedia.org/api/rest_v1/page/summary/{title}
 *
 * 使用 localStorage 永久快取（人物 / 場館 baseline 資訊鮮少變動）。
 */

import type { LangCode } from '../i18n';

const CACHE_KEY = 'wiki:v1';

export interface WikiSummary {
  title: string;
  description?: string;
  extract: string;
  thumbnailUrl?: string;
  pageUrl: string;
}

let cache: Record<string, WikiSummary | null> | null = null;

function loadCache(): Record<string, WikiSummary | null> {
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

function cacheKey(term: string, lang: LangCode): string {
  return `${lang}:${term}`;
}

export function lookupWikiCached(term: string, lang: LangCode): WikiSummary | null | undefined {
  const c = loadCache();
  return c[cacheKey(term, lang)];
}

interface WikiApiResponse {
  type?: string;
  title?: string;
  description?: string;
  extract?: string;
  thumbnail?: { source: string };
  content_urls?: { desktop?: { page: string } };
}

export async function fetchWikiSummary(term: string, lang: LangCode = 'zh'): Promise<WikiSummary | null> {
  const c = loadCache();
  const key = cacheKey(term, lang);
  if (key in c) return c[key];

  // zh.wikipedia 對「正體 vs 簡體」 redirect 不太穩定，用 zh-tw 較精準
  const host = lang === 'zh' ? 'zh.wikipedia.org' : `${lang}.wikipedia.org`;
  const url = `https://${host}/api/rest_v1/page/summary/${encodeURIComponent(term)}?redirect=true`;
  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (lang === 'zh') headers['Accept-Language'] = 'zh-tw';
    const res = await fetch(url, { headers });
    if (!res.ok) {
      c[key] = null;
      saveCache();
      return null;
    }
    const data = (await res.json()) as WikiApiResponse;
    if (data.type === 'disambiguation' || !data.extract) {
      c[key] = null;
      saveCache();
      return null;
    }
    const summary: WikiSummary = {
      title: data.title ?? term,
      description: data.description,
      extract: data.extract,
      thumbnailUrl: data.thumbnail?.source,
      pageUrl: data.content_urls?.desktop?.page ?? `https://${host}/wiki/${encodeURIComponent(term)}`,
    };
    c[key] = summary;
    saveCache();
    return summary;
  } catch (e) {
    console.warn('[wiki] fetch failed:', term, e);
    return null;
  }
}
