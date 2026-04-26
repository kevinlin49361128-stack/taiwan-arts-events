/**
 * 台南市政府開放資料平台 adapter（stub）
 * 候選 endpoint：https://data.tainan.gov.tw/dataset/...
 * 目標補資料：奇美博物館、台南文化中心、藝術博物館
 */

import type { Event } from '../../types/event';
import type { AdapterFetchParams, EventAdapter } from './types';

export const tainanAdapter: EventAdapter = {
  id: 'tainan',
  scope: 'city',
  city: 'TNN',
  attribution: { name: '臺南市政府資料開放平台', url: 'https://data.tainan.gov.tw/' },
  async fetch(_p: AdapterFetchParams): Promise<Event[]> {
    return [];
  },
};
