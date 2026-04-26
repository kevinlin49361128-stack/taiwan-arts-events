import type { CityCode } from '../cities';
import type { Event, EventCategory } from '../../types/event';

export interface AdapterFetchParams {
  city: CityCode;
  /** 月曆當前游標（該月第一天 00:00），用來決定 fetch 範圍 */
  monthCursor: Date;
  /** 使用者勾選的類別 */
  categories: EventCategory[];
}

export interface EventAdapter {
  id: string;
  /** national 表示全台 base API（如文化部）；city 表示縣市專屬 adapter */
  scope: 'national' | 'city';
  /** scope === 'city' 時必填 */
  city?: CityCode;
  /** 顯示在 footer attribution 用 */
  attribution: { name: string; url: string };
  fetch: (params: AdapterFetchParams) => Promise<Event[]>;
}
