/**
 * 4 套主題定義 — 對應靈感來源：
 *  gallery   = 美術館白盒（MoMA / 北美館）
 *  concert   = 音樂廳古典（維也納金色大廳）⭐ 預設
 *  bauhaus   = 包浩斯構成（Kandinsky / ECM Records）
 *  secession = 維也納分離派（Klimt / Beethoven Frieze）
 */

export type ThemeId = 'gallery' | 'concert' | 'bauhaus' | 'secession';

export interface ThemeDef {
  id: ThemeId;
  nameZh: string;
  nameEn: string;
  /** 切換按鈕的代表色塊（CSS background 值） */
  swatch: string;
  /** 中文模式下的 tile URL（OSM/Carto 都用當地名稱） */
  tileUrl: string;
  /** EN/JA 模式下的 tile URL — Latin 字母地名。沒設則 fallback tileUrl */
  tileUrlLatin?: string;
  /** Leaflet tile attribution（HTML） */
  tileAttribution: string;
  /** Latin tile 的 attribution（沒設用 tileAttribution） */
  tileAttributionLatin?: string;
  /** 套到 .map-panel__map 的 CSS filter（讓底圖融入主題色調） */
  mapFilter: string;
}

const OSM_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const CARTO_ATTR = `${OSM_ATTR} &copy; <a href="https://carto.com/attributions">CARTO</a>`;
const WIKIMEDIA_ATTR = `${OSM_ATTR} | <a href="https://wikimediafoundation.org/wiki/Maps_Terms_of_Use">Wikimedia maps</a>`;

/** Wikimedia 的 OSM 國際版 tile（拉丁字母地名）— 給非中文模式用 */
const WIKIMEDIA_INTL = 'https://maps.wikimedia.org/osm-intl/{z}/{x}/{y}.png';

export const THEMES: Record<ThemeId, ThemeDef> = {
  gallery: {
    id: 'gallery',
    nameZh: '白盒',
    nameEn: 'Gallery',
    swatch: '#FAFAF7',
    tileUrl: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    tileUrlLatin: WIKIMEDIA_INTL,
    tileAttribution: CARTO_ATTR,
    tileAttributionLatin: WIKIMEDIA_ATTR,
    mapFilter: 'none',
  },
  concert: {
    id: 'concert',
    nameZh: '音樂廳',
    nameEn: 'Concert Hall',
    swatch: '#C9A062',
    tileUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    tileUrlLatin: WIKIMEDIA_INTL,
    tileAttribution: OSM_ATTR,
    tileAttributionLatin: WIKIMEDIA_ATTR,
    mapFilter: 'brightness(0.85) sepia(0.15) hue-rotate(-10deg)',
  },
  bauhaus: {
    id: 'bauhaus',
    nameZh: '構成',
    nameEn: 'Bauhaus',
    swatch:
      'linear-gradient(45deg, #E63946 33%, #F4A300 33% 66%, #1F4E79 66%)',
    tileUrl: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    tileUrlLatin: WIKIMEDIA_INTL,
    tileAttribution: CARTO_ATTR,
    tileAttributionLatin: WIKIMEDIA_ATTR,
    mapFilter: 'saturate(1.1) contrast(1.05)',
  },
  secession: {
    id: 'secession',
    nameZh: '分離派',
    nameEn: 'Vienna Secession',
    swatch: '#C9A227',
    tileUrl: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    tileUrlLatin: WIKIMEDIA_INTL,
    tileAttribution: CARTO_ATTR,
    tileAttributionLatin: WIKIMEDIA_ATTR,
    mapFilter: 'sepia(0.35) saturate(0.8) brightness(0.96)',
  },
};

/** 依當前語言取得 tile URL — 中文用 baked-in 中文 tile，其他語言用 Wikimedia 拉丁化 */
export function tileUrlForLang(theme: ThemeDef, lang: string): string {
  if (lang === 'zh' || !theme.tileUrlLatin) return theme.tileUrl;
  return theme.tileUrlLatin;
}

export function tileAttributionForLang(theme: ThemeDef, lang: string): string {
  if (lang === 'zh' || !theme.tileAttributionLatin) return theme.tileAttribution;
  return theme.tileAttributionLatin;
}

export const THEME_LIST = Object.values(THEMES);
export const DEFAULT_THEME: ThemeId = 'concert';
