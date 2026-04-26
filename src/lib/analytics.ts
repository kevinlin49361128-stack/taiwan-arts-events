/**
 * Plausible 網站分析（隱私友善 / 無 cookie banner）。
 *
 * 啟用方式：
 *   1. https://plausible.io 註冊（30 天 free trial / open source 自架免費）
 *   2. 加入網域，例如 arts.kevin.tw
 *   3. .env.local 加：VITE_PLAUSIBLE_DOMAIN=arts.kevin.tw
 *   4. 重 build / restart dev — 自動載入 plausible.js
 *
 * 沒設變數時這個檔不掛載任何 script，bundle size 完全無增加。
 */

const DOMAIN = import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined;

export function initAnalytics(): void {
  if (!DOMAIN || import.meta.env.DEV) return;
  if (document.querySelector('script[data-plausible]')) return;
  const s = document.createElement('script');
  s.defer = true;
  s.dataset.plausible = 'true';
  s.dataset.domain = DOMAIN;
  s.src = 'https://plausible.io/js/script.js';
  document.head.appendChild(s);
}

/** 自訂事件（譬如：紀錄哪個縣市/類別最熱門） */
export function trackEvent(
  name: string,
  props?: Record<string, string | number>,
): void {
  if (!DOMAIN) return;
  const w = window as unknown as {
    plausible?: (name: string, opts?: { props?: Record<string, unknown> }) => void;
  };
  w.plausible?.(name, props ? { props } : undefined);
}
