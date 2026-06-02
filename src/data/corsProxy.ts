/**
 * CORS proxy 包裝 — 給「沒設 CORS header」的縣市開放資料 API 用。
 *
 * 背景：部分縣市 API（如 data.ntpc.gov.tw）只允許自家 origin，
 * 瀏覽器跨域 fetch 會被擋。MOC 自帶 `Allow-Origin: *` 不需要這個。
 *
 * 啟用：
 *   1. 部署 workers/cors-proxy.ts（見 workers/README.md）
 *   2. .env.local 加：VITE_CORS_PROXY_URL=https://cors-proxy.your-domain.workers.dev
 *
 * 未設定時 needsProxy() 的目標 host 會回 null，呼叫端據此乾淨 no-op，
 * 不會在瀏覽器丟出一堆 CORS 紅字。
 */

const PROXY_URL = import.meta.env.VITE_CORS_PROXY_URL as string | undefined;

/** 這些 host 沒設 CORS，必須走 proxy 才能在瀏覽器 fetch */
const CORS_BLOCKED_HOSTS = new Set([
  'data.ntpc.gov.tw',
  'opendata.taichung.gov.tw',
  'datacenter.taichung.gov.tw',
  'data.tainan.gov.tw',
  'data.kcg.gov.tw',
]);

export function isProxyConfigured(): boolean {
  return typeof PROXY_URL === 'string' && PROXY_URL.length > 0;
}

/**
 * 回傳實際該打的 URL：
 *  - host 自帶 CORS（或未列入封鎖名單）→ 原 URL 直連
 *  - host 在封鎖名單且 proxy 已設定 → 包成 proxy URL
 *  - host 在封鎖名單但 proxy 未設定 → null（呼叫端應 no-op）
 */
export function resolveFetchUrl(targetUrl: string): string | null {
  let host: string;
  try {
    host = new URL(targetUrl).host;
  } catch {
    return null;
  }
  if (!CORS_BLOCKED_HOSTS.has(host)) return targetUrl; // 直連
  if (!isProxyConfigured()) return null; // 需 proxy 但未設定
  return `${PROXY_URL!.replace(/\/$/, '')}/?url=${encodeURIComponent(targetUrl)}`;
}
