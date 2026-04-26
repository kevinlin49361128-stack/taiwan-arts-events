/**
 * Sentry 錯誤監控初始化（lazy load — 只在 production + DSN 存在時啟用）。
 *
 * 啟用方式：
 *   1. https://sentry.io 註冊免費帳號（Personal tier 5,000 errors/month）
 *   2. 建一個 React project，拿 DSN
 *   3. .env.local 加：VITE_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
 *   4. 重 build / restart dev — 即生效
 *
 * 沒設 DSN 時這個檔不做任何事；不會增加 production bundle 中 Sentry SDK 的重量
 * （因為動態 import）。
 */

const DSN = import.meta.env.VITE_SENTRY_DSN as string | undefined;

export async function initSentry(): Promise<void> {
  if (!DSN || import.meta.env.DEV) return;
  try {
    const Sentry = await import('@sentry/react');
    Sentry.init({
      dsn: DSN,
      environment: import.meta.env.MODE,
      tracesSampleRate: 0.1,
      replaysSessionSampleRate: 0,
      replaysOnErrorSampleRate: 0.5,
    });
  } catch (e) {
    console.warn('[sentry] init failed:', e);
  }
}
