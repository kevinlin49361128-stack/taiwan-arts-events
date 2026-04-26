/**
 * 新北市政府開放資料平台 adapter（stub）
 * 候選 endpoint：https://data.ntpc.gov.tw/api/datasets/{id}/json
 * 目標補資料：新北市美術館、藝文中心、新莊文化藝術中心等
 */

import type { Event } from '../../types/event';
import type { AdapterFetchParams, EventAdapter } from './types';

export const ntpcAdapter: EventAdapter = {
  id: 'ntpc',
  scope: 'city',
  city: 'NTPC',
  attribution: { name: '新北市政府資料開放平台', url: 'https://data.ntpc.gov.tw/' },
  async fetch(_p: AdapterFetchParams): Promise<Event[]> {
    return [];
  },
};
