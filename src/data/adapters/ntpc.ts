/**
 * 新北市政府開放資料平台 adapter — 新北市文化局藝文活動。
 *
 * Endpoint（2026-06 驗證可用，免 key）：
 *   https://data.ntpc.gov.tw/api/datasets/781b822e-214a-4b9a-b4db-32c9f4626d98/json
 *
 * 已知雷：
 *  - 資料量小（~30 筆），且多數是行政公告（轉知訊息／徵件／一般公告），
 *    真正的藝文活動只有少數，已用 TYPE_MAP 白名單過濾。
 *  - 無經緯度、無結構化地址。場館藏在 description 第二個逗號欄位，
 *    用 extractVenue() 啟發式抽取後交給既有 geocoder 補位（約半數可定位，
 *    其餘只在行事曆/清單出現，不上地圖）。
 *  - description 為 `標題,場館,主辦,對象費用,完整介紹` 的逗號串接格式。
 */

import type { Event, EventCategory, Venue } from '../../types/event';
import type { AdapterFetchParams, EventAdapter } from './types';
import { resolveFetchUrl } from '../corsProxy';

const ENDPOINT =
  'https://data.ntpc.gov.tw/api/datasets/781b822e-214a-4b9a-b4db-32c9f4626d98/json';

interface NtpcRaw {
  author?: string;
  type?: string;
  startdate?: string; // "2026-06-26"
  enddate?: string;
  title?: string;
  link?: string;
  description?: string;
  pubdate?: string;
}

/**
 * NTPC type 字串 → 內部分類。
 * 只列出「真正的藝文活動」類型；未列入的（轉知訊息、徵件／徵選、
 * 一般公告等行政訊息）一律過濾掉。key 已移除全形空白做正規化。
 */
const TYPE_MAP: Record<string, EventCategory> = {
  音樂: 'music',
  戲劇: 'drama',
  舞蹈: 'dance',
  展覽: 'exhibition',
  '講座／研討會／說明會': 'lecture',
  '活動、表演與節慶': 'variety',
};

/** 場館關鍵字：第二欄含這些字才當作可定位場館 */
const VENUE_HINTS = ['館', '中心', '園區', '廳', '劇院', '劇場', '廣場', '公園', '藝文', '展演'];
/** 排除字：第二欄含這些字代表是主辦單位/模糊地點，不抽 */
const VENUE_REJECT = ['依各', '主辦', '承辦', '協辦', '單位', '線上', '報名', '免費', '一般民眾', '洽詢'];

function normalizeType(type: string | undefined): string {
  return (type ?? '').replace(/\s|　/g, '');
}

/** "2026-06-26" → "2026-06-26T00:00:00+08:00" */
function toIso(date: string | undefined): string {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return '';
  return `${date}T00:00:00+08:00`;
}

/**
 * 從 description 第二個逗號欄位啟發式抽取場館名。
 * 找不到可靠場館時回空字串（事件仍會出現在清單，只是不上地圖）。
 */
function extractVenue(description: string | undefined): string {
  if (!description) return '';
  // 全形逗號與半形逗號都切
  const parts = description.split(/[,，]/).map((s) => s.trim());
  const candidate = parts[1] ?? '';
  if (!candidate) return '';
  if (VENUE_REJECT.some((w) => candidate.includes(w))) return '';
  if (!VENUE_HINTS.some((w) => candidate.includes(w))) return '';
  // 多場館以「、」分隔時取第一個
  let first = candidate.split('、')[0].trim();
  // 清掉會干擾 geocode 的雜訊後綴（如「戶外園區」「戶外廣場」→ 留核心場館名）
  first = first.replace(/(戶外園區|戶外廣場|戶外|園區廣場)$/, '').trim();
  if (!first) return '';
  // 已含縣市前綴就原樣；否則補「新北市」助 geocode
  return first.startsWith('新北') || first.startsWith('臺北') || first.startsWith('台北')
    ? first
    : `新北市${first}`;
}

export const ntpcAdapter: EventAdapter = {
  id: 'ntpc',
  scope: 'city',
  city: 'NTPC',
  attribution: { name: '新北市政府資料開放平台', url: 'https://data.ntpc.gov.tw/' },

  async fetch({ categories }: AdapterFetchParams): Promise<Event[]> {
    const wanted = new Set(categories);

    // data.ntpc.gov.tw 沒設 CORS，需走 proxy。未部署 proxy 時乾淨 no-op。
    const url = resolveFetchUrl(ENDPOINT);
    if (!url) return [];

    let raw: NtpcRaw[];
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`NTPC HTTP ${res.status}`);
      const parsed = await res.json();
      raw = Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn('[ntpc] fetch failed:', e);
      return [];
    }

    const events: Event[] = [];
    raw.forEach((r, idx) => {
      const category = TYPE_MAP[normalizeType(r.type)];
      if (!category) return; // 過濾行政公告
      if (!wanted.has(category)) return; // 不在使用者勾選類別
      const startDate = toIso(r.startdate);
      if (!startDate) return;
      const endDate = toIso(r.enddate) || startDate;

      const venueName = extractVenue(r.description);
      const venue: Venue = {
        name: venueName,
        address: venueName, // 交給 geocoder 補座標
        lat: null,
        lng: null,
      };

      const fullDesc = (r.description ?? '').split(/[,，]/).slice(4).join('，').trim();

      events.push({
        id: `ntpc:${idx}:${r.startdate ?? ''}`,
        source: 'ntpc',
        city: 'NTPC',
        title: r.title ?? '（未命名活動）',
        category,
        startDate,
        endDate,
        isMultiDay: startDate.slice(0, 10) !== endDate.slice(0, 10),
        venue,
        description: fullDesc || undefined,
        officialUrl: r.link || undefined,
        organizers: r.author ? [r.author] : undefined,
      });
    });

    return events;
  },
};
