import type { CityCode } from '../cities';
import type { EventAdapter } from './types';
import { mocAdapter } from './moc';
import { kcgAdapter } from './kcg';
import { tpeAdapter } from './tpe';
import { ntpcAdapter } from './ntpc';
import { tycAdapter } from './tyc';
import { taichungAdapter } from './taichung';
import { tainanAdapter } from './tainan';

/**
 * 所有已知 adapter。
 *
 * 註：city-scope adapters 目前都是 stub（fetch 回空陣列）。
 * 之後找到 endpoint 後實作 fetch() 即可，不需動 registry。
 *
 * 新增縣市 adapter：
 *   1. 在 ./{cityCode}.ts 寫一個 EventAdapter export
 *   2. 在這裡 import 並 push 到陣列
 *   3. 完成 — useEvents 會自動依縣市挑出來呼叫
 */
const ADAPTERS: EventAdapter[] = [
  mocAdapter,        // national 全台
  kcgAdapter,        // KHH
  tpeAdapter,        // TPE
  ntpcAdapter,       // NTPC
  tycAdapter,        // TYC
  taichungAdapter,   // TXG
  tainanAdapter,     // TNN
];

export function adaptersForCity(city: CityCode): EventAdapter[] {
  return ADAPTERS.filter((a) => a.scope === 'national' || a.city === city);
}

export function allAdapterAttributions() {
  // 只顯示 national + 「實際有 fetch 的」city adapters。
  // 目前所有 city stubs 都是空殼，先一律列出讓 footer 看起來完整。
  return ADAPTERS.map((a) => a.attribution);
}
