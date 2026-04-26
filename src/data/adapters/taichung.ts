/**
 * 台中市政府開放資料平台 adapter（stub）
 * 候選 endpoint：https://opendata.taichung.gov.tw/dataset/...
 * 目標補資料：國美館、歌劇院、文英館
 */

import type { Event } from '../../types/event';
import type { AdapterFetchParams, EventAdapter } from './types';

export const taichungAdapter: EventAdapter = {
  id: 'taichung',
  scope: 'city',
  city: 'TXG',
  attribution: { name: '臺中市政府資料開放平台', url: 'https://opendata.taichung.gov.tw/' },
  async fetch(_p: AdapterFetchParams): Promise<Event[]> {
    return [];
  },
};
