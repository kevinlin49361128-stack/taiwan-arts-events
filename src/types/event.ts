import type { CityCode } from '../data/cities';

export type EventCategory =
  | 'music'
  | 'drama'
  | 'dance'
  | 'lecture'
  | 'film'
  | 'children'
  | 'variety'
  | 'exhibition'
  | 'other';

export type AdapterId = 'moc' | 'kcg' | 'tpe' | 'ntpc' | 'tyc' | 'taichung' | 'tainan';

export interface Venue {
  name: string;
  address: string;
  /** null 表示缺座標、或 geocode 失敗 */
  lat: number | null;
  lng: number | null;
  /** true 表示座標來自 Nominatim 補位（非原始資料） */
  geocoded?: boolean;
}

export interface Event {
  /** 全 app 唯一 id：`{source}:{originalId}:{showIndex}` */
  id: string;
  source: AdapterId;
  /** 該活動屬於哪個縣市（依場館位址判定） */
  city: CityCode;
  title: string;
  category: EventCategory;
  /** ISO 8601，含時區，e.g. "2026-04-26T19:30:00+08:00" */
  startDate: string;
  endDate: string;
  /** 是否為跨日 / 多日活動（展覽常為 true） */
  isMultiDay: boolean;
  venue: Venue;
  imageUrl?: string;
  description?: string;
  /** 官方宣傳頁 */
  officialUrl?: string;
  /** 售票連結 */
  ticketUrl?: string;
  /** 主辦/演出單位 */
  organizers?: string[];

  // 領域特定欄位（後期 NER 抽取）
  music?: { composers?: string[]; program?: string[]; performers?: string[] };
  exhibition?: { artists?: string[]; curator?: string; medium?: string };
}
