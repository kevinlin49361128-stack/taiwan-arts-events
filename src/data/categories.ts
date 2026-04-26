import type { EventCategory } from '../types/event';

export interface CategoryDef {
  id: EventCategory;
  nameZh: string;
  nameEn: string;
  /** Concert Hall 主題下的代表色；Phase 3 主題系統會抽出 per-theme palette */
  color: string;
  /** Sidebar/marker icon — 暫用 unicode 符號，Phase 1.4 marker 階段可換 SVG */
  icon: string;
  /** MOC API 對應 category 數字 */
  mocCategory?: number;
}

/**
 * MOC API category 真實對照（2026-04-26 驗證）：
 *  1=音樂  2=戲劇  3=舞蹈  6=展覽  7=講座/導覽
 *  8=影像/星象/VR  11=街頭藝人/晚會  5=實驗節目（混雜）
 *
 * children/兒童 在 MOC 沒獨立 category，多數活動藏在其他類別裡。
 */
export const CATEGORIES: Record<EventCategory, CategoryDef> = {
  music:      { id: 'music',      nameZh: '音樂', nameEn: 'Music',      color: '#C9A062', icon: '♪', mocCategory: 1 },
  exhibition: { id: 'exhibition', nameZh: '展覽', nameEn: 'Exhibition', color: '#3F6B5C', icon: '◧', mocCategory: 6 },
  drama:      { id: 'drama',      nameZh: '戲劇', nameEn: 'Drama',      color: '#A33B26', icon: '◆', mocCategory: 2 },
  dance:      { id: 'dance',      nameZh: '舞蹈', nameEn: 'Dance',      color: '#7B1F1F', icon: '◈', mocCategory: 3 },
  lecture:    { id: 'lecture',    nameZh: '講座', nameEn: 'Lecture',    color: '#8B7D6B', icon: '✎', mocCategory: 7 },
  film:       { id: 'film',       nameZh: '影像', nameEn: 'Film',       color: '#5C7A8C', icon: '▶', mocCategory: 8 },
  variety:    { id: 'variety',    nameZh: '綜藝', nameEn: 'Variety',    color: '#9B8550', icon: '★', mocCategory: 11 },
  children:   { id: 'children',   nameZh: '親子', nameEn: 'Children',   color: '#D4A85F', icon: '✿' /* MOC 未獨立分類 */ },
  other:      { id: 'other',      nameZh: '其他', nameEn: 'Other',      color: '#6B6B6B', icon: '•', mocCategory: 5 },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

/** MOC category number → internal EventCategory */
export const MOC_CATEGORY_MAP: Record<string, EventCategory> = {
  '1': 'music',
  '2': 'drama',
  '3': 'dance',
  '5': 'other',
  '6': 'exhibition',
  '7': 'lecture',
  '8': 'film',
  '11': 'variety',
};

/** 預設啟用的類別（與使用者初始興趣對齊：美術館 + 古典音樂） */
export const DEFAULT_CATEGORIES: EventCategory[] = ['music', 'exhibition'];
