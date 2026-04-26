/**
 * 台灣主要文化場館清單 — 永遠在地圖上以淡色標記顯示，
 * 與「活動 marker」視覺區分（活動是當期、場館是常設地標）。
 *
 * 收錄標準：國家級 / 直轄市重點 / 知名地標。
 * 不追求完整，需要時擴充即可（社群也可貢獻）。
 */

import type { CityCode } from './cities';

export type LandmarkType = 'museum' | 'concert' | 'theater' | 'cultural';

export interface Landmark {
  id: string;
  nameZh: string;
  nameEn: string;
  type: LandmarkType;
  city: CityCode;
  /** [lat, lng] */
  position: [number, number];
  address?: string;
  url?: string;
}

export const LANDMARK_TYPE_DEFS: Record<
  LandmarkType,
  { icon: string; color: string; nameZh: string; nameEn: string }
> = {
  museum:   { icon: '🎨', color: '#3F6B5C', nameZh: '美術館 / 博物館', nameEn: 'Museum' },
  concert:  { icon: '♪',  color: '#C9A062', nameZh: '音樂廳',          nameEn: 'Concert Hall' },
  theater:  { icon: '🎭', color: '#A33B26', nameZh: '劇院',            nameEn: 'Theater' },
  cultural: { icon: '🏛', color: '#8B7D6B', nameZh: '文化中心',        nameEn: 'Cultural Center' },
};

export const LANDMARKS: Landmark[] = [
  // === 臺北市 ===
  { id: 'tpe-ntch',  nameZh: '國家戲劇院',         nameEn: 'National Theater',                     type: 'theater',  city: 'TPE', position: [25.0354, 121.5182], address: '臺北市中正區中山南路21-1號', url: 'https://npac-ntch.org/' },
  { id: 'tpe-ncho',  nameZh: '國家音樂廳',         nameEn: 'National Concert Hall',                type: 'concert',  city: 'TPE', position: [25.0368, 121.5190], address: '臺北市中正區中山南路21-1號', url: 'https://npac-ntch.org/' },
  { id: 'tpe-tfam',  nameZh: '臺北市立美術館',     nameEn: 'Taipei Fine Arts Museum',              type: 'museum',   city: 'TPE', position: [25.0723, 121.5247], address: '臺北市中山區中山北路三段181號', url: 'https://www.tfam.museum/' },
  { id: 'tpe-moca',  nameZh: '當代藝術館 MOCA',    nameEn: 'Museum of Contemporary Art Taipei',    type: 'museum',   city: 'TPE', position: [25.0507, 121.5191], address: '臺北市大同區長安西路39號', url: 'https://www.mocataipei.org.tw/' },
  { id: 'tpe-zsh',   nameZh: '中山堂',             nameEn: 'Zhongshan Hall',                       type: 'cultural', city: 'TPE', position: [25.0436, 121.5089], address: '臺北市中正區延平南路98號' },
  { id: 'tpe-tpac',  nameZh: '臺北表演藝術中心',   nameEn: 'Taipei Performing Arts Center',        type: 'theater',  city: 'TPE', position: [25.0847, 121.5244], address: '臺北市士林區劍潭路1號', url: 'https://www.tpac-taipei.org/' },
  { id: 'tpe-ncpi',  nameZh: '國家攝影文化中心',   nameEn: 'National Center of Photography',       type: 'museum',   city: 'TPE', position: [25.0475, 121.5161], address: '臺北市中正區忠孝西路一段70號' },
  { id: 'tpe-npm',   nameZh: '國立故宮博物院',     nameEn: 'National Palace Museum',               type: 'museum',   city: 'TPE', position: [25.1022, 121.5485], address: '臺北市士林區至善路二段221號', url: 'https://www.npm.gov.tw/' },
  { id: 'tpe-ntm',   nameZh: '國立臺灣博物館',     nameEn: 'National Taiwan Museum',               type: 'museum',   city: 'TPE', position: [25.0431, 121.5151], address: '臺北市中正區襄陽路2號', url: 'https://www.ntm.gov.tw/' },

  // === 新北市 ===
  { id: 'ntpc-jum',  nameZh: '朱銘美術館',         nameEn: 'Juming Museum',                        type: 'museum',   city: 'NTPC', position: [25.2329, 121.6566], address: '新北市金山區西勢湖2號', url: 'https://www.juming.org.tw/' },
  { id: 'ntpc-yfm',  nameZh: '新北市鶯歌陶瓷博物館', nameEn: 'New Taipei City Yingge Ceramics Museum', type: 'museum', city: 'NTPC', position: [24.9531, 121.3539], address: '新北市鶯歌區文化路200號', url: 'https://www.ceramics.ntpc.gov.tw/' },
  { id: 'ntpc-xz',   nameZh: '新莊文化藝術中心',   nameEn: 'Xinzhuang Cultural Arts Center',       type: 'cultural', city: 'NTPC', position: [25.0473, 121.4440], address: '新北市新莊區中平路133號' },

  // === 桃園市 ===
  { id: 'tyc-pac',   nameZh: '桃園展演中心',       nameEn: 'Taoyuan Arts Center',                  type: 'theater',  city: 'TYC', position: [25.0175, 121.2987], address: '桃園市桃園區中正路1188號' },
  { id: 'tyc-hsm',   nameZh: '橫山書法藝術館',     nameEn: 'Hengshan Calligraphy Art Center',      type: 'museum',   city: 'TYC', position: [25.0117, 121.2494], address: '桃園市大園區大仁路100號' },

  // === 新竹市 ===
  { id: 'hsz-cca',   nameZh: '新竹市文化局演藝廳', nameEn: 'Hsinchu Performing Arts Center',       type: 'theater',  city: 'HSZ', position: [24.8117, 120.9681], address: '新竹市東區東大路二段15巷1號' },

  // === 臺中市 ===
  { id: 'txg-ntmofa', nameZh: '國立臺灣美術館',    nameEn: 'National Taiwan Museum of Fine Arts',  type: 'museum',   city: 'TXG', position: [24.1454, 120.6648], address: '臺中市西區五權西路一段2號', url: 'https://www.ntmofa.gov.tw/' },
  { id: 'txg-tnnto', nameZh: '臺中國家歌劇院',     nameEn: 'National Taichung Theater',            type: 'theater',  city: 'TXG', position: [24.1641, 120.6395], address: '臺中市西屯區惠來路二段101號', url: 'https://www.npac-ntt.org/' },
  { id: 'txg-cwc',   nameZh: '臺中市文化局文化中心', nameEn: 'Taichung Cultural Center',           type: 'cultural', city: 'TXG', position: [24.1463, 120.6713], address: '臺中市西區英才路600號' },
  { id: 'txg-mw',    nameZh: '文英館',             nameEn: 'Wun-Ying Hall',                        type: 'cultural', city: 'TXG', position: [24.1467, 120.6829], address: '臺中市北區雙十路一段10之5號' },

  // === 臺南市 ===
  { id: 'tnn-cmm',   nameZh: '奇美博物館',         nameEn: 'Chimei Museum',                        type: 'museum',   city: 'TNN', position: [22.9343, 120.2257], address: '臺南市仁德區文華路二段66號', url: 'https://www.chimeimuseum.org/' },
  { id: 'tnn-tnam1', nameZh: '臺南市美術館 1 館',  nameEn: 'Tainan Art Museum 1',                  type: 'museum',   city: 'TNN', position: [22.9909, 120.2032], address: '臺南市中西區南門路37號', url: 'https://www.tnam.museum/' },
  { id: 'tnn-tnam2', nameZh: '臺南市美術館 2 館',  nameEn: 'Tainan Art Museum 2',                  type: 'museum',   city: 'TNN', position: [22.9888, 120.2042], address: '臺南市中西區忠義路二段1號', url: 'https://www.tnam.museum/' },
  { id: 'tnn-tcc',   nameZh: '臺南文化中心',       nameEn: 'Tainan Cultural Center',               type: 'cultural', city: 'TNN', position: [22.9748, 120.2216], address: '臺南市東區中華東路三段332號' },

  // === 高雄市 ===
  // 座標權威來源：MOC API（cloud.culture.tw）的活動 showInfo[].lat/lng — 各場館多筆活動皆一致
  { id: 'khh-wwy',   nameZh: '衛武營國家藝術文化中心', nameEn: 'National Kaohsiung Center for the Arts', type: 'theater', city: 'KHH', position: [22.6230, 120.3424], address: '高雄市鳳山區三多一路1號', url: 'https://www.npac-weiwuying.org/' },
  { id: 'khh-pier2', nameZh: '駁二藝術特區',       nameEn: 'Pier-2 Art Center',                    type: 'cultural', city: 'KHH', position: [22.6200, 120.2817], address: '高雄市鹽埕區大勇路1號', url: 'https://pier2.org/' },
  { id: 'khh-kmfa',  nameZh: '高雄市立美術館',     nameEn: 'Kaohsiung Museum of Fine Arts',        type: 'museum',   city: 'KHH', position: [22.6567, 120.2866], address: '高雄市鼓山區美術館路80號', url: 'https://www.kmfa.gov.tw/' },
  { id: 'khh-cmck',  nameZh: '高雄市文化中心',     nameEn: 'Kaohsiung Cultural Center',            type: 'cultural', city: 'KHH', position: [22.6258, 120.3181], address: '高雄市苓雅區五福一路67號' },
  { id: 'khh-mh',    nameZh: '高雄市音樂館',       nameEn: 'Kaohsiung Music Hall',                 type: 'concert',  city: 'KHH', position: [22.6276, 120.2869], address: '高雄市鹽埕區河西路99號' },
  { id: 'khh-kmcc',  nameZh: '高雄流行音樂中心',   nameEn: 'Kaohsiung Music Center',               type: 'concert',  city: 'KHH', position: [22.6182, 120.2886], address: '高雄市鹽埕區真愛路1號', url: 'https://kpmc.com.tw/' },
  { id: 'khh-kcam',  nameZh: '高雄兒童美術館',     nameEn: 'Kaohsiung Children\'s Art Museum',     type: 'museum',   city: 'KHH', position: [22.6579, 120.2828], address: '高雄市鼓山區馬卡道路330號' },
  { id: 'khh-dadong', nameZh: '大東文化藝術中心',  nameEn: 'Dadong Arts Center',                   type: 'cultural', city: 'KHH', position: [22.6248, 120.3634], address: '高雄市鳳山區光遠路161號' },

  // === 嘉義市/縣 ===
  { id: 'cyq-cypac', nameZh: '嘉義縣表演藝術中心', nameEn: 'Chiayi Performing Arts Center',        type: 'theater',  city: 'CYQ', position: [23.5442, 120.4320], address: '嘉義縣民雄鄉建國路二段265號' },

  // === 宜蘭縣 ===
  { id: 'ila-ncfta', nameZh: '國立傳統藝術中心',   nameEn: 'National Center for Traditional Arts', type: 'cultural', city: 'ILA', position: [24.6778, 121.8265], address: '宜蘭縣五結鄉五濱路二段201號', url: 'https://www.ncfta.gov.tw/' },
  { id: 'ila-lym',   nameZh: '蘭陽博物館',         nameEn: 'Lanyang Museum',                       type: 'museum',   city: 'ILA', position: [24.8741, 121.8324], address: '宜蘭縣頭城鎮青雲路三段750號' },

  // === 花蓮縣 ===
  { id: 'hua-hccip', nameZh: '花蓮文化創意產業園區', nameEn: 'Hualien Cultural & Creative Industries Park', type: 'cultural', city: 'HUA', position: [23.9763, 121.6048], address: '花蓮縣花蓮市中華路144號' },

  // === 臺東縣 ===
  { id: 'ttt-ttam',  nameZh: '臺東美術館',         nameEn: 'Taitung Art Museum',                   type: 'museum',   city: 'TTT', position: [22.7505, 121.1327], address: '臺東縣臺東市浙江路350號' },
];

export function landmarksForCity(city: CityCode): Landmark[] {
  return LANDMARKS.filter((l) => l.city === city);
}
