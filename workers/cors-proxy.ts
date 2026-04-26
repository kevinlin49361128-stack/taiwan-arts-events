/**
 * Cloudflare Worker: CORS proxy（備用）
 *
 * MOC API 自帶 CORS allow `*`，目前不需要這個 worker。
 * 留著作為備用：若有他縣市開放資料 API 沒設 CORS，可以走這裡。
 *
 * 部署：
 *   wrangler deploy
 *   設定 routes 指到 https://api.your-domain.tw/proxy/*
 *
 * 用法：
 *   fetch('https://api.your-domain.tw/proxy/?url=' + encodeURIComponent(targetUrl))
 *
 * 安全：限定 ALLOWED_HOSTS，避免淪為 open relay。
 */

const ALLOWED_HOSTS = new Set([
  'cloud.culture.tw',
  'data.kcg.gov.tw',
  'api.kcg.gov.tw',
  'data.taipei',
  'data.ntpc.gov.tw',
  'opendata.tycg.gov.tw',
  'opendata.taichung.gov.tw',
  'data.tainan.gov.tw',
]);

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const target = url.searchParams.get('url');
    if (!target) return new Response('missing ?url=', { status: 400 });

    let parsed: URL;
    try {
      parsed = new URL(target);
    } catch {
      return new Response('bad url', { status: 400 });
    }
    if (!ALLOWED_HOSTS.has(parsed.host)) {
      return new Response(`host not allowed: ${parsed.host}`, { status: 403 });
    }

    const upstream = await fetch(target, {
      headers: { 'User-Agent': 'taiwan-arts-events-proxy/1.0' },
    });
    const body = await upstream.arrayBuffer();
    return new Response(body, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('Content-Type') ?? 'application/octet-stream',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  },
};
