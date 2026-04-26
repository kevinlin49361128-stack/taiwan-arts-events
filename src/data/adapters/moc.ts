/**
 * 文化部全國藝文活動 API adapter
 *
 * 已知雷（驗證於 2026-04-26）：
 *  - `category=all` 回 200 但 body 為空，**必須**逐 category 平行 fetch
 *  - 展覽不在此 dataset，由獨立的 exhibition adapter 處理（Phase 1.2b）
 *  - curl 拿不到 body（疑似 bot 偵測），瀏覽器 fetch 正常
 *
 * 回應結構：
 *  - 一筆 raw event 含 showInfo[]（陣列），可能多場次不同地點
 *  - 我們把每個 showInfo 攤平成獨立 Event（不同 marker）
 */

import type { CityCode } from '../cities';
import { CITIES } from '../cities';
import type { Event, Venue } from '../../types/event';
import { CATEGORIES, MOC_CATEGORY_MAP } from '../categories';
import { extractDomainFields } from '../ner';
import type { AdapterFetchParams, EventAdapter } from './types';

const BASE_URL =
  'https://cloud.culture.tw/frontsite/trans/SearchShowAction.do?method=doFindTypeJ';

// ---------- Raw response types ----------

interface MocShowInfo {
  time?: string;          // "2026/06/15 19:30:00"
  endTime?: string;       // "2026/06/15 21:30:00"
  location?: string;      // "臺北市中正區中山南路21-1號..."
  locationName?: string;  // "國家音樂廳"
  latitude?: string;      // "25.0367564" (字串)
  longitude?: string;     // "121.519047"
  onSales?: string;       // "Y" / "N"
  price?: string;
}

interface MocRawEvent {
  UID: string;
  title: string;
  category: string;       // "1" 字串
  startDate: string;      // "2026/06/15"
  endDate: string;
  showInfo?: MocShowInfo[];
  imageUrl?: string;
  descriptionFilterHtml?: string;
  sourceWebPromote?: string;
  webSales?: string;
  masterUnit?: string[];
  showUnit?: string;
  supportUnit?: string[];
  subUnit?: string[];
  otherUnit?: string[];
}

// ---------- Helpers ----------

/** "2026/06/15 19:30:00" or "2026/06/15" → ISO 含 +08:00 */
function toIso(taipeiDate: string | undefined, fallbackDate?: string): string {
  const raw = taipeiDate || fallbackDate || '';
  if (!raw) return '';
  // 補上時間
  const padded = raw.includes(' ') ? raw : `${raw} 00:00:00`;
  // "yyyy/MM/dd HH:mm:ss" → "yyyy-MM-ddTHH:mm:ss+08:00"
  return padded.replace(/\//g, '-').replace(' ', 'T') + '+08:00';
}

function parseFloatSafe(s: string | undefined): number | null {
  if (!s) return null;
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

/**
 * 依 location 字串推斷縣市。MOC 用「臺」非「台」。
 * 大部分 location 開頭就是縣市名（"臺北市..."、"高雄市..."）。
 */
function detectCity(location: string | undefined): CityCode | null {
  if (!location) return null;
  for (const c of Object.values(CITIES)) {
    if (location.startsWith(c.nameZh)) return c.code;
    // 容錯：「台」vs「臺」
    if (c.nameZh.startsWith('臺') && location.startsWith('台' + c.nameZh.slice(1))) {
      return c.code;
    }
  }
  return null;
}

function unitsToOrganizers(raw: MocRawEvent): string[] {
  const arr: string[] = [];
  if (raw.showUnit) arr.push(raw.showUnit);
  if (raw.masterUnit) arr.push(...raw.masterUnit);
  if (raw.subUnit) arr.push(...raw.subUnit);
  if (raw.supportUnit) arr.push(...raw.supportUnit);
  return arr.filter(Boolean);
}

/** 攤平一筆 raw event 為多筆 Event（每個 showInfo 一筆） */
function flattenEvent(raw: MocRawEvent, intendedCity: CityCode): Event[] {
  const category = MOC_CATEGORY_MAP[raw.category] ?? 'other';
  const organizers = unitsToOrganizers(raw);
  const description = raw.descriptionFilterHtml
    ? raw.descriptionFilterHtml.replace(/<[^>]+>/g, '').trim()
    : undefined;

  const showInfos: MocShowInfo[] = raw.showInfo?.length
    ? raw.showInfo
    : [{ time: raw.startDate, endTime: raw.endDate, location: '', locationName: '' }];

  return showInfos
    .map((show, idx) => {
      const cityCode = detectCity(show.location);
      // 過濾不屬於目前查詢縣市的場次
      if (cityCode !== intendedCity) return null;

      const venue: Venue = {
        name: show.locationName || '',
        address: show.location || '',
        lat: parseFloatSafe(show.latitude),
        lng: parseFloatSafe(show.longitude),
      };

      const startDate = toIso(show.time, raw.startDate);
      const endDate = toIso(show.endTime, raw.endDate);
      const isMultiDay = startDate.slice(0, 10) !== endDate.slice(0, 10);

      const ner = extractDomainFields(description, category);

      const event: Event = {
        id: `moc:${raw.UID}:${idx}`,
        source: 'moc',
        city: cityCode,
        title: raw.title,
        category,
        startDate,
        endDate,
        isMultiDay,
        venue,
        imageUrl: raw.imageUrl || undefined,
        description,
        officialUrl: raw.sourceWebPromote || undefined,
        ticketUrl: raw.webSales || undefined,
        organizers: organizers.length ? organizers : undefined,
        ...ner,
      };
      return event;
    })
    .filter((e): e is Event => e !== null);
}

// ---------- Fetch ----------

async function fetchCategory(mocCategory: number): Promise<MocRawEvent[]> {
  const res = await fetch(`${BASE_URL}&category=${mocCategory}`);
  if (!res.ok) throw new Error(`MOC category=${mocCategory}: HTTP ${res.status}`);
  const text = await res.text();
  if (!text) return []; // 已知 category=all 為空、其他偶爾為空
  try {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn(`[moc] category=${mocCategory} JSON parse failed`, e);
    return [];
  }
}

export const mocAdapter: EventAdapter = {
  id: 'moc',
  scope: 'national',
  attribution: {
    name: '文化部全國藝文活動資訊系統',
    url: 'https://cloud.culture.tw/frontsite/opendata/',
  },
  async fetch({ city, categories }: AdapterFetchParams): Promise<Event[]> {
    // 找出要 fetch 哪些 MOC category
    const targets = categories
      .map((c) => CATEGORIES[c].mocCategory)
      .filter((n): n is number => typeof n === 'number');

    if (targets.length === 0) return [];

    const results = await Promise.allSettled(targets.map(fetchCategory));
    const allRaw: MocRawEvent[] = [];
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') allRaw.push(...r.value);
      else console.warn(`[moc] category=${targets[i]} failed:`, r.reason);
    });

    const events: Event[] = [];
    for (const raw of allRaw) {
      events.push(...flattenEvent(raw, city));
    }
    return events;
  },
};
