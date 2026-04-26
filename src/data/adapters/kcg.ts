/**
 * 高雄市政府開放資料平台 adapter（暫時 stub）
 *
 * 實測發現文化部 MOC API（category=6 展覽 / category=1 音樂）已涵蓋高雄主要場館：
 *   高美館、駁二、衛武營、兒美館、高市圖、文化中心 等。
 *
 * 目前高雄本地額外資料價值有限。未來擴充候選 endpoint：
 *   - https://api.kcg.gov.tw/api/service/ — 高雄城市資料平台
 *   - https://data.kcg.gov.tw/dataset/?q=展演 — 開放資料平台搜尋
 *   - 駁二 / 衛武營 / 高美館 各自 RSS / iCal feeds
 *
 * 啟用方式：實作 fetch() 後在 ./registry.ts 取消註解 push(kcgAdapter)。
 */

import type { Event } from '../../types/event';
import type { AdapterFetchParams, EventAdapter } from './types';

export const kcgAdapter: EventAdapter = {
  id: 'kcg',
  scope: 'city',
  city: 'KHH',
  attribution: {
    name: '高雄市政府資料開放平台',
    url: 'https://data.kcg.gov.tw/',
  },
  async fetch(_params: AdapterFetchParams): Promise<Event[]> {
    // TODO: 找到合適 endpoint 後實作
    return [];
  },
};
