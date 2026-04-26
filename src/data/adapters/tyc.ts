/**
 * 桃園市政府開放資料平台 adapter（stub）
 * 候選 endpoint：https://data.tycg.gov.tw/dataset/...
 * 目標補資料：桃園展演中心、橫山書法藝術館、市立美術館
 */

import type { Event } from '../../types/event';
import type { AdapterFetchParams, EventAdapter } from './types';

export const tycAdapter: EventAdapter = {
  id: 'tyc',
  scope: 'city',
  city: 'TYC',
  attribution: { name: '桃園市政府資料開放平台', url: 'https://data.tycg.gov.tw/' },
  async fetch(_p: AdapterFetchParams): Promise<Event[]> {
    return [];
  },
};
