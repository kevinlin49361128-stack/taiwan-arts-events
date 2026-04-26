/**
 * Cloudflare Worker: OPENTIX 兩廳院文化生活 爬蟲
 *
 * MOC API 對許多音樂活動只有標題＋場館＋售票連結，完整節目單／演出者／曲目都在
 * OPENTIX 上。OPENTIX 是 Next.js SPA，瀏覽器 fetch 直接被 CORS 擋；走這個 Worker 抓。
 *
 * URL: GET https://opentix-scraper.your-domain.workers.dev/program/{id}
 * 回傳: JSON { title, performers[], composers[], program[], description, image }
 *
 * 部署：
 *   wrangler deploy
 *   wrangler kv:namespace create OPENTIX_CACHE
 *   wrangler.toml 加 [[kv_namespaces]] binding="OPENTIX_CACHE"
 *
 *   # 設定速率限制（避免被 OPENTIX 封）：
 *   compatibility_flags = ["nodejs_compat"]
 *
 * 之後在 .env.local 加：
 *   VITE_OPENTIX_SCRAPER_URL=https://opentix-scraper.your-domain.workers.dev
 *
 * 然後 src/data/opentix.ts 會自動啟用 enrichment。
 */

interface Env {
  OPENTIX_CACHE: KVNamespace;
}

const CACHE_TTL = 60 * 60 * 24 * 7; // 7 天

interface ScrapedProgram {
  title?: string;
  performers?: string[];
  composers?: string[];
  program?: string[];
  description?: string;
  image?: string;
  /** scrape time iso string */
  scrapedAt: string;
}

/**
 * Next.js 把全部 server-rendered 資料塞在 <script id="__NEXT_DATA__"> 的 JSON 裡。
 * OPENTIX 也用這個。我們抓出後巡找 program 物件。
 *
 * 結構會隨 OPENTIX 改版浮動，需要實測。先寫保守版本，找不到欄位就回空。
 */
function parseNextData(html: string): unknown {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch {
    return null;
  }
}

function findFirst<T>(obj: unknown, predicate: (v: unknown) => v is T): T | null {
  if (predicate(obj)) return obj;
  if (!obj || typeof obj !== 'object') return null;
  for (const v of Object.values(obj as Record<string, unknown>)) {
    const found = findFirst(v, predicate);
    if (found) return found;
  }
  return null;
}

interface OpentixProgramObject {
  programName?: string;
  programDescription?: string;
  performers?: string;
  programInfo?: string;
  imageUrls?: string[];
  posterUrl?: string;
}

function looksLikeProgram(v: unknown): v is OpentixProgramObject {
  if (!v || typeof v !== 'object') return false;
  const obj = v as Record<string, unknown>;
  return (
    typeof obj.programName === 'string' ||
    typeof obj.programDescription === 'string' ||
    typeof obj.performers === 'string'
  );
}

function splitItems(s: string | undefined): string[] {
  if (!s) return [];
  return s
    .split(/[、，,\n／/]/)
    .map((x) => x.trim())
    .filter((x) => x.length > 0 && x.length < 80);
}

async function scrape(programId: string): Promise<ScrapedProgram> {
  const url = `https://www.opentix.life/program/${programId}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 taiwan-arts-events-scraper/1.0 (+https://github.com/yourname/taiwan-arts-events)',
      'Accept-Language': 'zh-TW,zh;q=0.9',
    },
    cf: { cacheTtl: 3600, cacheEverything: true },
  });
  if (!res.ok) throw new Error(`OPENTIX returned ${res.status}`);
  const html = await res.text();
  const next = parseNextData(html);
  const prog = next ? findFirst<OpentixProgramObject>(next, looksLikeProgram) : null;

  const out: ScrapedProgram = { scrapedAt: new Date().toISOString() };
  if (prog) {
    if (prog.programName) out.title = prog.programName;
    if (prog.programDescription) out.description = prog.programDescription;
    if (prog.performers) out.performers = splitItems(prog.performers);
    if (prog.programInfo) out.program = splitItems(prog.programInfo);
    if (prog.posterUrl) out.image = prog.posterUrl;
    else if (prog.imageUrls?.[0]) out.image = prog.imageUrls[0];
  }
  return out;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/program\/([0-9]+)$/);
    if (!m) {
      return new Response('usage: GET /program/{id}', {
        status: 400,
        headers: { 'Access-Control-Allow-Origin': '*' },
      });
    }
    const id = m[1];

    // KV cache
    const cacheKey = `opentix:${id}`;
    const cached = await env.OPENTIX_CACHE?.get(cacheKey);
    if (cached) {
      return new Response(cached, {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          'Access-Control-Allow-Origin': '*',
          'X-Cache': 'HIT',
        },
      });
    }

    let result: ScrapedProgram;
    try {
      result = await scrape(id);
    } catch (e) {
      return new Response(JSON.stringify({ error: (e as Error).message }), {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }
    const body = JSON.stringify(result);
    if (env.OPENTIX_CACHE) {
      await env.OPENTIX_CACHE.put(cacheKey, body, { expirationTtl: CACHE_TTL });
    }
    return new Response(body, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
        'X-Cache': 'MISS',
      },
    });
  },
};
