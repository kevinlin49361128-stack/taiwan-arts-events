/**
 * Cloudflare Worker: iCal feed generator (Cron Trigger 每日 03:00 UTC)
 *
 * 提供穩定 URL 讓使用者「訂閱」整個城市/類別的活動到 Google/Apple Calendar，
 * 自動每日更新（比一筆一筆下載 .ics 殺手得多）。
 *
 * URL 例：
 *   https://feed.your-domain.tw/khh/music.ics       高雄音樂類整月
 *   https://feed.your-domain.tw/tpe/all.ics         台北全部
 *
 * 部署：
 *   wrangler deploy
 *   wrangler kv:namespace create ICAL_CACHE
 *   wrangler.toml 加 [[kv_namespaces]] binding="ICAL_CACHE" 與 cron 設定
 *
 *   # Cron schedule
 *   [triggers]
 *   crons = ["0 3 * * *"]   # 每日 03:00 UTC = 11:00 台灣
 *
 * 流程：
 *   - scheduled() 每日跑：對每個 (city, category) 組合 → fetch MOC → 生成 ics → 寫入 KV
 *   - fetch() 處理 GET 請求：路由 /{city}/{category}.ics → 從 KV 讀回
 */

interface Env {
  ICAL_CACHE: KVNamespace;
}

const CITIES = ['KHH', 'TPE', 'NTPC', 'TYC', 'TXG', 'TNN'] as const;
const MOC_CATEGORIES = [1, 2, 3, 6, 7, 8, 11];

const MOC_BASE = 'https://cloud.culture.tw/frontsite/trans/SearchShowAction.do?method=doFindTypeJ';

interface MocEvent {
  UID: string;
  title: string;
  category: string;
  startDate: string;
  endDate: string;
  showInfo?: Array<{
    time?: string;
    endTime?: string;
    location?: string;
    locationName?: string;
    latitude?: string;
    longitude?: string;
  }>;
  sourceWebPromote?: string;
  webSales?: string;
  descriptionFilterHtml?: string;
}

const CITY_PREFIX: Record<string, string> = {
  KHH: '高雄市',
  TPE: '臺北市',
  NTPC: '新北市',
  TYC: '桃園市',
  TXG: '臺中市',
  TNN: '臺南市',
};

function escapeIcs(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function dt(s: string): string {
  // "2026/06/15 19:30:00" → "20260615T193000"
  const cleaned = s.replace(/[\/: ]/g, '');
  return cleaned.length >= 14 ? cleaned.slice(0, 8) + 'T' + cleaned.slice(8, 14) : cleaned;
}

function eventToIcs(e: MocEvent, show: NonNullable<MocEvent['showInfo']>[number], idx: number): string {
  const start = show.time ? dt(show.time) : dt(e.startDate + ' 000000');
  const end = show.endTime ? dt(show.endTime) : dt(e.endDate + ' 235959');
  const summary = escapeIcs(e.title);
  const loc = escapeIcs(`${show.locationName ?? ''}, ${show.location ?? ''}`);
  const desc = escapeIcs((e.descriptionFilterHtml ?? '').replace(/<[^>]+>/g, '').slice(0, 1000));
  const url = e.sourceWebPromote || e.webSales || '';
  const uid = `${e.UID}-${idx}@arts.tw`;
  return [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTART;TZID=Asia/Taipei:${start}`,
    `DTEND;TZID=Asia/Taipei:${end}`,
    `SUMMARY:${summary}`,
    `LOCATION:${loc}`,
    `DESCRIPTION:${desc}`,
    url ? `URL:${url}` : '',
    'END:VEVENT',
  ].filter(Boolean).join('\r\n');
}

async function fetchCategory(c: number): Promise<MocEvent[]> {
  const r = await fetch(`${MOC_BASE}&category=${c}`);
  if (!r.ok) return [];
  return r.json();
}

async function buildFeed(city: string, category: string | 'all'): Promise<string> {
  const targets = category === 'all' ? MOC_CATEGORIES : [parseInt(category, 10)];
  const results = await Promise.all(targets.map(fetchCategory));
  const events = results.flat();
  const prefix = CITY_PREFIX[city];
  const vevents: string[] = [];
  for (const e of events) {
    for (const [i, show] of (e.showInfo ?? []).entries()) {
      if (!show.location?.startsWith(prefix)) continue;
      vevents.push(eventToIcs(e, show, i));
    }
  }
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//taiwan-arts-events//feed//EN',
    `X-WR-CALNAME:${city} 藝文活動`,
    'X-WR-TIMEZONE:Asia/Taipei',
    ...vevents,
    'END:VCALENDAR',
  ].join('\r\n');
}

export default {
  async scheduled(_ev: ScheduledEvent, env: Env): Promise<void> {
    for (const city of CITIES) {
      for (const cat of [...MOC_CATEGORIES.map(String), 'all']) {
        try {
          const feed = await buildFeed(city, cat);
          await env.ICAL_CACHE.put(`feed:${city}:${cat}`, feed, { expirationTtl: 60 * 60 * 36 });
        } catch (e) {
          console.error('[ical] failed', city, cat, e);
        }
      }
    }
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/([A-Z]{3})\/([a-z0-9]+)\.ics$/);
    if (!m) return new Response('not found', { status: 404 });
    const [, city, cat] = m;
    let feed = await env.ICAL_CACHE.get(`feed:${city}:${cat}`);
    if (!feed) {
      // Cache miss — build on demand
      feed = await buildFeed(city, cat);
      await env.ICAL_CACHE.put(`feed:${city}:${cat}`, feed, { expirationTtl: 60 * 60 * 36 });
    }
    return new Response(feed, {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      },
    });
  },
};
