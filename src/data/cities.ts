/**
 * 台灣 22 縣市定義
 * - center: [lat, lng]，市政府/縣治所在地
 * - zoom: 直轄市/大縣 10、小市 12、東部與離島依面積調整
 */

export type CityCode =
  | 'KEE' | 'TPE' | 'NTPC' | 'TYC' | 'HSZ' | 'HSQ' | 'ILA'
  | 'MIA' | 'TXG' | 'CHA' | 'NAN' | 'YUN'
  | 'CYI' | 'CYQ' | 'TNN' | 'KHH' | 'PIF'
  | 'HUA' | 'TTT'
  | 'PEN' | 'KIN' | 'LIE';

export type Region = 'north' | 'central' | 'south' | 'east' | 'islands';

export interface City {
  code: CityCode;
  nameZh: string;
  nameEn: string;
  /** [lat, lng] */
  center: [number, number];
  zoom: number;
  region: Region;
}

export const CITIES: Record<CityCode, City> = {
  // 北部
  KEE:  { code: 'KEE',  nameZh: '基隆市', nameEn: 'Keelung',     center: [25.1276, 121.7392], zoom: 12, region: 'north' },
  TPE:  { code: 'TPE',  nameZh: '臺北市', nameEn: 'Taipei',      center: [25.0330, 121.5654], zoom: 11, region: 'north' },
  NTPC: { code: 'NTPC', nameZh: '新北市', nameEn: 'New Taipei',  center: [25.0124, 121.4657], zoom: 10, region: 'north' },
  TYC:  { code: 'TYC',  nameZh: '桃園市', nameEn: 'Taoyuan',     center: [24.9937, 121.3010], zoom: 10, region: 'north' },
  HSZ:  { code: 'HSZ',  nameZh: '新竹市', nameEn: 'Hsinchu City',center: [24.8138, 120.9675], zoom: 12, region: 'north' },
  HSQ:  { code: 'HSQ',  nameZh: '新竹縣', nameEn: 'Hsinchu',     center: [24.7037, 121.0177], zoom: 10, region: 'north' },
  ILA:  { code: 'ILA',  nameZh: '宜蘭縣', nameEn: 'Yilan',       center: [24.7021, 121.7378], zoom: 10, region: 'north' },
  // 中部
  MIA:  { code: 'MIA',  nameZh: '苗栗縣', nameEn: 'Miaoli',      center: [24.5602, 120.8214], zoom: 10, region: 'central' },
  TXG:  { code: 'TXG',  nameZh: '臺中市', nameEn: 'Taichung',    center: [24.1477, 120.6736], zoom: 10, region: 'central' },
  CHA:  { code: 'CHA',  nameZh: '彰化縣', nameEn: 'Changhua',    center: [24.0818, 120.5388], zoom: 10, region: 'central' },
  NAN:  { code: 'NAN',  nameZh: '南投縣', nameEn: 'Nantou',      center: [23.9609, 120.9719], zoom: 9,  region: 'central' },
  YUN:  { code: 'YUN',  nameZh: '雲林縣', nameEn: 'Yunlin',      center: [23.7092, 120.4313], zoom: 10, region: 'central' },
  // 南部
  CYI:  { code: 'CYI',  nameZh: '嘉義市', nameEn: 'Chiayi City', center: [23.4801, 120.4491], zoom: 12, region: 'south' },
  CYQ:  { code: 'CYQ',  nameZh: '嘉義縣', nameEn: 'Chiayi',      center: [23.4523, 120.2554], zoom: 10, region: 'south' },
  TNN:  { code: 'TNN',  nameZh: '臺南市', nameEn: 'Tainan',      center: [22.9999, 120.2270], zoom: 10, region: 'south' },
  KHH:  { code: 'KHH',  nameZh: '高雄市', nameEn: 'Kaohsiung',   center: [22.6273, 120.3014], zoom: 10, region: 'south' },
  PIF:  { code: 'PIF',  nameZh: '屏東縣', nameEn: 'Pingtung',    center: [22.6724, 120.4878], zoom: 10, region: 'south' },
  // 東部
  HUA:  { code: 'HUA',  nameZh: '花蓮縣', nameEn: 'Hualien',     center: [23.9871, 121.6015], zoom: 9,  region: 'east' },
  TTT:  { code: 'TTT',  nameZh: '臺東縣', nameEn: 'Taitung',     center: [22.7583, 121.1444], zoom: 9,  region: 'east' },
  // 離島
  PEN:  { code: 'PEN',  nameZh: '澎湖縣', nameEn: 'Penghu',      center: [23.5711, 119.5793], zoom: 11, region: 'islands' },
  KIN:  { code: 'KIN',  nameZh: '金門縣', nameEn: 'Kinmen',      center: [24.4488, 118.3768], zoom: 11, region: 'islands' },
  LIE:  { code: 'LIE',  nameZh: '連江縣', nameEn: 'Lienchiang',  center: [26.1606, 119.9525], zoom: 11, region: 'islands' },
};

/** 依區域分組的下拉選單順序 */
export const CITY_GROUPS: { region: Region; label: string; cities: City[] }[] = [
  { region: 'north',   label: '北部', cities: ['KEE', 'TPE', 'NTPC', 'TYC', 'HSZ', 'HSQ', 'ILA'].map(c => CITIES[c as CityCode]) },
  { region: 'central', label: '中部', cities: ['MIA', 'TXG', 'CHA', 'NAN', 'YUN'].map(c => CITIES[c as CityCode]) },
  { region: 'south',   label: '南部', cities: ['CYI', 'CYQ', 'TNN', 'KHH', 'PIF'].map(c => CITIES[c as CityCode]) },
  { region: 'east',    label: '東部', cities: ['HUA', 'TTT'].map(c => CITIES[c as CityCode]) },
  { region: 'islands', label: '離島', cities: ['PEN', 'KIN', 'LIE'].map(c => CITIES[c as CityCode]) },
];

export const DEFAULT_CITY: CityCode = 'KHH';
