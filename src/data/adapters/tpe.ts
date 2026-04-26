/**
 * 台北市政府開放資料平台 adapter
 *
 * MOC API 已涵蓋北美館、台北表演藝術中心、中山堂等主要場館。
 * 此 adapter 預留：補上市府活動、藝文工作坊等地方資料。
 *
 * 候選 endpoint：
 *   - https://data.taipei/api/dataset/{rid}/list
 *   - 觀光傳播局活動表（可搜「藝文」）
 *   - 文化局活動 API（如有）
 *
 * 啟用：實作 fetch() 並在 ./registry.ts push(tpeAdapter)
 */

import type { Event } from '../../types/event';
import type { AdapterFetchParams, EventAdapter } from './types';

export const tpeAdapter: EventAdapter = {
  id: 'tpe',
  scope: 'city',
  city: 'TPE',
  attribution: { name: '臺北市政府資料開放平台', url: 'https://data.taipei/' },
  async fetch(_p: AdapterFetchParams): Promise<Event[]> {
    return [];
  },
};
